import { inject, Injectable, OnDestroy, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { arrayRemove, arrayUnion } from '@angular/fire/firestore';
import { IdLike, PhenonetUser } from '@core/core.model';
import { AuthService } from '@core/services/auth.service';
import { BaseResourceService } from '@core/services/base-resource.service';
import { LanguageService } from '@core/services/language.service';
import { Individual } from '@shared/models/individual.model';
import { PublicUser } from '@shared/models/public-user.model';
import { SourceType } from '@shared/models/source-type.model';
import { Roles } from '@shared/models/user-roles.enum';
import { IndividualService } from '@shared/services/individual.service'; // fixme
import { MasterdataService } from '@shared/services/masterdata.service';
import { combineLatest, Observable, of, Subscription } from 'rxjs';
import { distinctUntilKeyChanged, filter, first, map, shareReplay, switchMap } from 'rxjs/operators';
import { PublicUserService } from './public-user.service';

@Injectable({ providedIn: 'root' })
export class UserService extends BaseResourceService<PhenonetUser> implements OnDestroy {
  private publicUserService = inject(PublicUserService);
  private authService = inject(AuthService);
  private individualService = inject(IndividualService);
  private masterdataService = inject(MasterdataService);
  private languageService = inject(LanguageService);

  private subscriptions = new Subscription();
  public publicUser$: Observable<PublicUser | null>;
  public publicUser: Signal<PublicUser | null | undefined>;
  public user$: Observable<PhenonetUser | null>;
  public user: Signal<PhenonetUser | null | undefined>;
  public roles$: Observable<string[]>;
  public roles: Signal<string[] | undefined>;

  constructor() {
    super('users');

    const sharedFirebaseUser$ = this.authService.firebaseUser$.pipe(shareReplay({ bufferSize: 1, refCount: false }));
    this.publicUser$ = sharedFirebaseUser$.pipe(
      switchMap(firebaseUser =>
        firebaseUser?.uid ? this.publicUserService.get('UserService.publicUser$', firebaseUser.uid) : of(null)
      )
    );
    this.user$ = sharedFirebaseUser$.pipe(
      switchMap(firebaseUser => (firebaseUser?.uid ? this.get('UserService.user$', firebaseUser.uid) : of(null)))
    );

    // load roles or initialize roles array if public user document does not exist or roles array is not defined
    this.roles$ = this.publicUser$.pipe(map(publicUser => (publicUser && publicUser.roles ? publicUser.roles : [])));

    this.user = toSignal(this.user$);
    this.publicUser = toSignal(this.publicUser$);
    this.roles = toSignal(this.roles$);

    this.subscriptions.add(
      this.user$
        .pipe(
          filter((user): user is PhenonetUser => !!user?.locale),
          distinctUntilKeyChanged('locale')
        )
        .subscribe(user => void this.languageService.changeLocale(user.locale))
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  changeLanguage(caller: string, newLocale: string) {
    this.upsert(caller, { locale: newLocale }, this.authService.getUserId()!);
  }

  followIndividual(target: string | Observable<Individual>): Observable<void> {
    return this.individualObservable(target).pipe(
      first(),
      switchMap(id => this.followUnfollow({ following_individuals: arrayUnion(id) }))
    );
  }

  unfollowIndividual(target: string | Observable<Individual>): Observable<void> {
    return this.individualObservable(target).pipe(
      first(),
      switchMap(id => this.followUnfollow({ following_individuals: arrayRemove(id) }))
    );
  }

  followUser(target: string | Observable<PublicUser & IdLike>): Observable<void> {
    return this.idObservable(target).pipe(
      first(),
      switchMap(id => this.followUnfollow({ following_users: arrayUnion(id) }))
    );
  }

  unfollowUser(target: string | Observable<PublicUser & IdLike>): Observable<void> {
    return this.idObservable(target).pipe(
      first(),
      switchMap(id => this.followUnfollow({ following_users: arrayRemove(id) }))
    );
  }

  isFollowingUser(target: string | Observable<PublicUser & IdLike>): Observable<boolean> {
    return combineLatest([this.idObservable(target), this.user$]).pipe(
      map(([id, user]) => (user!.following_users ? user!.following_users.includes(id) : false))
    );
  }

  isFollowingIndividual(target: string | Observable<Individual>): Observable<boolean> {
    return combineLatest([this.individualObservable(target), this.user$]).pipe(
      map(([individual, user]) =>
        user?.following_individuals ? user.following_individuals.includes(individual) : false
      )
    );
  }

  // TODO test upsert! (former update op)
  private followUnfollow(partial: Partial<unknown>): Observable<void> {
    return this.upsert('UserService.followUnfollow', partial, this.authService.getUserId()!).pipe(
      map(() => {
        return; // map to void
      })
    );
  }

  getFollowedIndividuals(limit$: Observable<number>): Observable<Individual[]> {
    return combineLatest([this.user$, limit$, this.masterdataService.phenoYear$]).pipe(
      filter(
        ([user, , year]) =>
          user?.following_individuals !== undefined && user.following_individuals.length !== 0 && year !== undefined
      ),
      switchMap(([user, limit, year]) => this.individualService.listByIds(user!.following_individuals!, year, limit))
    );
  }

  getFollowedUsers(limit$: Observable<number>): Observable<(PublicUser & IdLike)[]> {
    return combineLatest([this.user$, limit$]).pipe(
      filter(([user]) => user!.following_users !== undefined && user!.following_users.length !== 0),
      switchMap(([user, limit]) =>
        combineLatest(
          user!
            .following_users!.slice(0, limit)
            .map(user_id => this.publicUserService.getWithId('UserService.getFollowedUsers', user_id))
        )
      )
    );
  }

  private idObservable(target: string | Observable<IdLike>) {
    if (typeof target === 'string') {
      return of(target);
    } else {
      return target.pipe(map(x => x.id));
    }
  }

  private individualObservable(target: string | Observable<Individual>) {
    if (typeof target === 'string') {
      return of(target);
    } else {
      return target.pipe(map(x => x.individual));
    }
  }

  public isRanger(): Observable<boolean> {
    return this.roles$.pipe(map(roles => roles.includes(Roles.RANGER)));
  }

  public getSource(): Observable<SourceType> {
    // defaults to globe source
    return this.roles$.pipe(map(roles => (roles.includes(Roles.RANGER) ? 'ranger' : 'globe')));
  }
}

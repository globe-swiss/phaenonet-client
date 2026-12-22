// TypeScript 6.0 migration declarations

// Moment locale imports are side-effect only - no module
declare module 'moment/locale/de-ch';
declare module 'moment/locale/fr-ch';
declare module 'moment/locale/it-ch';

// browser-update lacks type declarations
declare module 'browser-update';

// Temporal namespace used by @firebase/firestore
declare namespace Temporal {
  interface Instant {
    epochSeconds: number;
    epochMilliseconds: number;
    epochMicroseconds: bigint;
    epochNanoseconds: bigint;
  }
  interface Duration {
    years: number;
    months: number;
    weeks: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
    microseconds: number;
    nanoseconds: number;
    sign: number;
    blank: boolean;
  }
  interface ZonedDateTime {
    epochSeconds: number;
    epochMilliseconds: number;
    epochMicroseconds: bigint;
    epochNanoseconds: bigint;
    timeZone: TimeZone;
    offset: string;
    offsetNanoseconds: number;
  }
  interface PlainDate {
    year: number;
    month: number;
    day: number;
    dayOfWeek: number;
    dayOfYear: number;
    weekOfYear: number;
    daysInWeek: number;
    daysInMonth: number;
    daysInYear: number;
    monthsInYear: number;
    inLeapYear: boolean;
  }
  interface PlainTime {
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
    microsecond: number;
    nanosecond: number;
  }
  interface PlainDateTime extends PlainDate, PlainTime {}
  interface TimeZone {
    id: string;
  }
}

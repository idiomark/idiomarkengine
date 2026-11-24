/**
 * Date Extensions for Idiomark SDK
 *
 * Utility extensions for date processing and formatting
 */

import Foundation

// MARK: - Date Extensions

public extension Date {

    // MARK: - Formatting

    /// ISO8601 string representation
    var iso8601String: String {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [
            .withInternetDateTime,
            .withFractionalSeconds
        ]
        return formatter.string(from: self)
    }

    /// Initialize from ISO8601 string
    init?(iso8601 string: String) {
        let formatter = ISO8601DateFormatter()
        formatter.formatOptions = [
            .withInternetDateTime,
            .withFractionalSeconds
        ]

        guard let date = formatter.date(from: string) else {
            return nil
        }

        self = date
    }

    /// Relative time string (e.g., "2 hours ago")
    var relativeString: String {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .full
        return formatter.localizedString(for: self, relativeTo: Date())
    }

    /// Short relative time string (e.g., "2h ago")
    var shortRelativeString: String {
        let formatter = RelativeDateTimeFormatter()
        formatter.unitsStyle = .short
        return formatter.localizedString(for: self, relativeTo: Date())
    }

    /// Formatted date string
    func formatted(style: DateFormatter.Style = .medium) -> String {
        let formatter = DateFormatter()
        formatter.dateStyle = style
        formatter.timeStyle = .none
        return formatter.string(from: self)
    }

    /// Formatted date and time string
    func formattedDateTime(
        dateStyle: DateFormatter.Style = .medium,
        timeStyle: DateFormatter.Style = .short
    ) -> String {
        let formatter = DateFormatter()
        formatter.dateStyle = dateStyle
        formatter.timeStyle = timeStyle
        return formatter.string(from: self)
    }

    // MARK: - Time Intervals

    /// Time since date
    func timeIntervalSince(_ date: Date) -> TimeInterval {
        return self.timeIntervalSince(date)
    }

    /// Days since date
    var daysSince: Int {
        return Int(timeIntervalSinceNow / -86400)
    }

    /// Hours since date
    var hoursSince: Int {
        return Int(timeIntervalSinceNow / -3600)
    }

    /// Minutes since date
    var minutesSince: Int {
        return Int(timeIntervalSinceNow / -60)
    }

    /// Check if date is today
    var isToday: Bool {
        return Calendar.current.isDateInToday(self)
    }

    /// Check if date is yesterday
    var isYesterday: Bool {
        return Calendar.current.isDateInYesterday(self)
    }

    /// Check if date is tomorrow
    var isTomorrow: Bool {
        return Calendar.current.isDateInTomorrow(self)
    }

    /// Check if date is this week
    var isThisWeek: Bool {
        return Calendar.current.isDate(self, equalTo: Date(), toGranularity: .weekOfYear)
    }

    /// Check if date is this month
    var isThisMonth: Bool {
        return Calendar.current.isDate(self, equalTo: Date(), toGranularity: .month)
    }

    /// Check if date is this year
    var isThisYear: Bool {
        return Calendar.current.isDate(self, equalTo: Date(), toGranularity: .year)
    }

    // MARK: - Date Arithmetic

    /// Add days to date
    func addingDays(_ days: Int) -> Date {
        return Calendar.current.date(byAdding: .day, value: days, to: self) ?? self
    }

    /// Add hours to date
    func addingHours(_ hours: Int) -> Date {
        return Calendar.current.date(byAdding: .hour, value: hours, to: self) ?? self
    }

    /// Add minutes to date
    func addingMinutes(_ minutes: Int) -> Date {
        return Calendar.current.date(byAdding: .minute, value: minutes, to: self) ?? self
    }

    /// Add seconds to date
    func addingSeconds(_ seconds: TimeInterval) -> Date {
        return self.addingTimeInterval(seconds)
    }

    /// Start of day
    var startOfDay: Date {
        return Calendar.current.startOfDay(for: self)
    }

    /// End of day
    var endOfDay: Date {
        var components = DateComponents()
        components.day = 1
        components.second = -1

        return Calendar.current.date(byAdding: components, to: startOfDay) ?? self
    }

    /// Start of week
    var startOfWeek: Date {
        let calendar = Calendar.current
        let components = calendar.dateComponents([.yearForWeekOfYear, .weekOfYear], from: self)

        return calendar.date(from: components) ?? self
    }

    /// Start of month
    var startOfMonth: Date {
        let calendar = Calendar.current
        let components = calendar.dateComponents([.year, .month], from: self)

        return calendar.date(from: components) ?? self
    }

    /// Start of year
    var startOfYear: Date {
        let calendar = Calendar.current
        let components = calendar.dateComponents([.year], from: self)

        return calendar.date(from: components) ?? self
    }

    // MARK: - Comparison

    /// Check if date is between two dates
    func isBetween(_ startDate: Date, _ endDate: Date) -> Bool {
        return self >= startDate && self <= endDate
    }

    /// Check if date is in the past
    var isInPast: Bool {
        return self < Date()
    }

    /// Check if date is in the future
    var isInFuture: Bool {
        return self > Date()
    }

    /// Days between two dates
    func days(to date: Date) -> Int {
        return Int(abs(timeIntervalSince(date)) / 86400)
    }

    /// Hours between two dates
    func hours(to date: Date) -> Int {
        return Int(abs(timeIntervalSince(date)) / 3600)
    }

    /// Minutes between two dates
    func minutes(to date: Date) -> Int {
        return Int(abs(timeIntervalSince(date)) / 60)
    }
}

// MARK: - DateComponent Extensions

public extension DateComponents {

    /// Initialize from days
    static func days(_ value: Int) -> DateComponents {
        var components = DateComponents()
        components.day = value
        return components
    }

    /// Initialize from hours
    static func hours(_ value: Int) -> DateComponents {
        var components = DateComponents()
        components.hour = value
        return components
    }

    /// Initialize from minutes
    static func minutes(_ value: Int) -> DateComponents {
        var components = DateComponents()
        components.minute = value
        return components
    }

    /// Initialize from seconds
    static func seconds(_ value: TimeInterval) -> DateComponents {
        var components = DateComponents()
        components.second = Int(value)
        return components
    }
}

// MARK: - DateFormatter Extensions

public extension DateFormatter {

    /// Shared date formatters for common formats
    static let iso8601: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .iso8601)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"
        formatter.timeZone = TimeZone(secondsFromGMT: 0)
        return formatter
    }()

    static let rfc3339: DateFormatter = {
        let formatter = DateFormatter()
        formatter.calendar = Calendar(identifier: .iso8601)
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd'T'HH:mm:ssXXXXX"
        return formatter
    }()

    static let shortDate: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .short
        formatter.timeStyle = .none
        return formatter
    }()

    static let mediumDate: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .medium
        formatter.timeStyle = .none
        return formatter
    }()

    static let longDate: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .long
        formatter.timeStyle = .none
        return formatter
    }()

    static let shortTime: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .none
        formatter.timeStyle = .short
        return formatter
    }()

    static let mediumTime: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .none
        formatter.timeStyle = .medium
        return formatter
    }()
}

// MARK: - Calendar Extensions

public extension Calendar {

    /// Number of days in month for date
    func daysInMonth(for date: Date) -> Int {
        guard let range = range(of: .day, in: .month, for: date) else {
            return 0
        }

        return range.count
    }

    /// Number of days in year for date
    func daysInYear(for date: Date) -> Int {
        guard let range = range(of: .day, in: .year, for: date) else {
            return 0
        }

        return range.count
    }

    /// Check if date is weekend
    func isDateInWeekend(_ date: Date) -> Bool {
        return !isDateInWeekday(date)
    }

    /// Check if date is weekday
    func isDateInWeekday(_ date: Date) -> Bool {
        let weekday = component(.weekday, from: date)

        #if os(macOS) || targetEnvironment(macCatalyst)
        // macOS uses different weekday constants
        return weekday >= 2 && weekday <= 6
        #else
        // iOS uses Sunday = 1, Saturday = 7
        return weekday >= 2 && weekday <= 6
        #endif
    }

    /// Get week number for date
    func weekNumber(for date: Date) -> Int {
        return component(.weekOfYear, from: date)
    }

    /// Get quarter for date
    func quarter(for date: Date) -> Int {
        let month = component(.month, from: date)
        return (month - 1) / 3 + 1
    }
}

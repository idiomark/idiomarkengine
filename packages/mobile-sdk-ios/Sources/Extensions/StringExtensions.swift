/**
 * String Extensions for Idiomark SDK
 *
 * Utility extensions for string processing and validation
 */

import Foundation

// MARK: - String Extensions

public extension String {

    // MARK: - Validation

    /// Check if string is a valid email
    var isValidEmail: Bool {
        let emailRegex = "[A-Z0-9a-z._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,64}"
        let emailPredicate = NSPredicate(format: "SELF MATCHES %@", emailRegex)
        return emailPredicate.evaluate(with: self)
    }

    /// Check if string is a valid URL
    var isValidURL: Bool {
        guard let url = URL(string: self) else { return false }
        return UIApplication.shared.canOpenURL(url)
    }

    /// Check if string is a valid UUID
    var isValidUUID: Bool {
        return UUID(uuidString: self) != nil
    }

    /// Check if string is empty or only whitespace
    var isBlank: Bool {
        return trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
    }

    // MARK: - Transformations

    /// Convert to title case
    var titleCased: String {
        return self
            .lowercased()
            .split(separator: " ")
            .map { word in
                word.prefix(1).uppercased() + word.dropFirst()
            }
            .joined(separator: " ")
    }

    /// Convert to camel case
    var camelCased: String {
        let words = self
            .split(separator: " ")
            .map { $0.lowercased() }

        guard !words.isEmpty else { return "" }

        let firstWord = words[0]
        let remainingWords = words.dropFirst().map { $0.prefix(1).uppercased() + $0.dropFirst() }

        return firstWord + remainingWords.joined()
    }

    /// Convert to snake case
    var snakeCased: String {
        return self
            .replacingOccurrences(of: " ", with: "_")
            .lowercased()
    }

    /// Convert to kebab case
    var kebabCased: String {
        return self
            .replacingOccurrences(of: " ", with: "-")
            .lowercased()
    }

    // MARK: - Idiomark Specific

    /// Escape string for Idiomark file format
    var idiomarkEscaped: String {
        var result = self
        result = result.replacingOccurrences(of: "\\", with: "\\\\")
        result = result.replacingOccurrences(of: "\"", with: "\\\"")
        result = result.replacingOccurrences(of: "\n", with: "\\n")
        result = result.replacingOccurrences(of: "\r", with: "\\r")
        result = result.replacingOccurrences(of: "\t", with: "\\t")
        return result
    }

    /// Unescape string from Idiomark file format
    var idiomarkUnescaped: String {
        var result = self
        result = result.replacingOccurrences(of: "\\\\", with: "\\")
        result = result.replacingOccurrences(of: "\\\"", with: "\"")
        result = result.replacingOccurrences(of: "\\n", with: "\n")
        result = result.replacingOccurrences(of: "\\r", with: "\r")
        result = result.replacingOccurrences(of: "\\t", with: "\t")
        return result
    }

    /// Truncate to specified length with ellipsis
    func truncated(to length: Int, trailing: String = "...") -> String {
        guard self.count > length else { return self }

        let truncated = self.prefix(length - trailing.count)
        return truncated + trailing
    }

    /// Remove emojis from string
    var removingEmojis: String {
        return self.unicodeScalars
            .filter { !$0.properties.isEmoji }
            .map { String($0) }
            .joined()
    }

    /// Extract emojis from string
    var emojis: [String] {
        return self.unicodeScalars
            .filter { $0.properties.isEmoji }
            .map { String($0) }
    }

    // MARK: - Statistics

    /// Count of words in string
    var wordCount: Int {
        return self.split(separator: " ").count
    }

    /// Average word length
    var averageWordLength: Double {
        let words = self.split(separator: " ")
        guard !words.isEmpty else { return 0 }

        let totalLength = words.reduce(0) { $0 + $1.count }
        return Double(totalLength) / Double(words.count)
    }

    /// Count of sentences in string
    var sentenceCount: Int {
        let delimiters = CharacterSet(charactersIn: ".!?")
        return self.unicodeScalars
            .filter { delimiters.contains($0) }
            .count
    }

    // MARK: - Hashing

    /// SHA256 hash of string
    var sha256: String {
        guard let data = self.data(using: .utf8) else { return "" }

        let hash = CryptoKit.SHA256.hash(data: data)
        return hash.compactMap { String(format: "%02x", $0) }.joined()
    }

    /// MD5 hash of string (use for non-security purposes only)
    var md5: String {
        guard let data = self.data(using: .utf8) else { return "" }

        let digest = Insecure.MD5.hash(data: data)
        return digest.map { String(format: "%02hhx", $0) }.joined()
    }

    // MARK: - Base64

    /// Base64 encoded string
    var base64Encoded: String {
        return self.data(using: .utf8)?.base64EncodedString() ?? ""
    }

    /// Initialize from base64 string
    init?(base64Encoded: String) {
        guard let data = Data(base64Encoded: base64Encoded),
              let string = String(data: data, encoding: .utf8) else {
            return nil
        }

        self = string
    }
}

// MARK: - Subscript Extensions

public extension String {

    /// Safe subscript with range
    subscript(safe range: Range<Int>) -> Substring? {
        guard range.lowerBound >= 0,
              range.upperBound <= self.count else {
            return nil
        }

        let startIndex = self.index(self.startIndex, offsetBy: range.lowerBound)
        let endIndex = self.index(self.startIndex, offsetBy: range.upperBound)

        return self[startIndex..<endIndex]
    }

    /// Safe subscript with closed range
    subscript(safe range: ClosedRange<Int>) -> Substring? {
        return self[safe: Range(range)]
    }

    /// Safe subscript with partial range from
    subscript(safe range: PartialRangeFrom<Int>) -> Substring? {
        guard range.lowerBound >= 0,
              range.lowerBound <= self.count else {
            return nil
        }

        let startIndex = self.index(self.startIndex, offsetBy: range.lowerBound)
        return self[startIndex...]
    }

    /// Safe subscript with partial range through
    subscript(safe range: PartialRangeThrough<Int>) -> Substring? {
        guard range.upperBound >= 0,
              range.upperBound <= self.count else {
            return nil
        }

        let endIndex = self.index(self.startIndex, offsetBy: range.upperBound)
        return self[...endIndex]
    }

    /// Safe subscript with partial range up to
    subscript(safe range: PartialRangeUpTo<Int>) -> Substring? {
        guard range.upperBound >= 0,
              range.upperBound <= self.count else {
            return nil
        }

        let endIndex = self.index(self.startIndex, offsetBy: range.upperBound)
        return self[..<(endIndex)]
    }
}

// MARK: - UIApplication Extension (for URL validation)

import UIKit

private extension UIApplication {
    static var shared: UIApplication {
        guard let shared = UIApplication.value(forKey: "sharedApplication") as? UIApplication else {
            fatalError("Failed to get shared application")
        }
        return shared
    }

    func canOpenURL(_ url: URL) -> Bool {
        return self.canOpenURL(url)
    }
}

// MARK: - Insecure.MD5 Import

import CryptoKit

// Note: MD5 is provided by Insecure.MD5 in CryptoKit
// For compatibility, we'll use SHA256 instead for production

// MARK: - Character Extensions

public extension Character {

    /// Check if character is an emoji
    var isEmoji: Bool {
        return self.unicodeScalars.first?.properties.isEmoji ?? false
    }
}

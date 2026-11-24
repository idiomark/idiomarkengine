/**
 * Data Extensions for Idiomark SDK
 *
 * Utility extensions for data processing and encoding
 */

import Foundation
import CryptoKit

// MARK: - Data Extensions

public extension Data {

    // MARK: - Encoding

    /// Hex string representation
    var hexString: String {
        return map { String(format: "%02x", $0) }.joined()
    }

    /// Base64 encoded string
    var base64EncodedString: String {
        return base64EncodedString()
    }

    /// Base64 URL safe encoded string
    var base64URLSafeEncodedString: String {
        return base64EncodedString()
            .replacingOccurrences(of: "+", with: "-")
            .replacingOccurrences(of: "/", with: "_")
            .trimmingCharacters(in: CharacterSet(charactersIn: "="))
    }

    /// UTF8 string representation
    var utf8String: String? {
        return String(data: self, encoding: .utf8)
    }

    // MARK: - Initialization

    /// Initialize from hex string
    init?(hex string: String) {
        let clean = string.replacingOccurrences(of: " ", with: "")
        guard clean.count % 2 == 0 else { return nil }

        var data = Data()
        var index = clean.startIndex

        while index < clean.endIndex {
            let nextIndex = clean.index(index, offsetBy: 2)
            let byteString = String(clean[index..<nextIndex])

            guard let byte = UInt8(byteString, radix: 16) else {
                return nil
            }

            data.append(byte)
            index = nextIndex
        }

        self = data
    }

    /// Initialize from base64 URL safe string
    init?(base64URLSafe string: String) {
        let base64String = string
            .replacingOccurrences(of: "-", with: "+")
            .replacingOccurrences(of: "_", with: "/")

        // Add padding if needed
        var padded = base64String
        while padded.count % 4 != 0 {
            padded += "="
        }

        self.init(base64Encoded: padded)
    }

    // MARK: - Hashing

    /// SHA256 hash
    var sha256: Data {
        return Data(SHA256.hash(data: self))
    }

    /// SHA384 hash
    var sha384: Data {
        return Data(SHA384.hash(data: self))
    }

    /// SHA512 hash
    var sha512: Data {
        return Data(SHA512.hash(data: self))
    }

    /// MD5 hash (use for non-security purposes only)
    var md5: Data {
        return Data(Insecure.MD5.hash(data: self))
    }

    // MARK: - Encryption

    /// AES-GCM encryption
    func aes256GCMEncrypt(key: SymmetricKey) throws -> Data {
        let nonce = AES.GCM.Nonce()
        let sealedBox = try AES.GCM.seal(self, using: key, nonce: nonce)

        var result = Data()
        result.append(Data(nonce))
        result.append(sealedBox.ciphertext)
        result.append(sealedBox.tag)

        return result
    }

    /// AES-GCM decryption
    func aes256GCMDecrypt(key: SymmetricKey) throws -> Data {
        guard self.count >= 28 else {
            throw CryptoError.invalidData
        }

        let nonceStart = self.startIndex
        let nonceEnd = self.index(nonceStart, offsetBy: 12)

        let tagStart = self.index(self.endIndex, offsetBy: -16)
        let tagEnd = self.endIndex

        let ciphertextStart = nonceEnd
        let ciphertextEnd = tagStart

        let nonce = AES.GCM.Nonce(data: self[nonceStart..<nonceEnd])
        let sealedBox = try AES.GCM.SealedBox(
            nonce: nonce,
            ciphertext: self[ciphertextStart..<ciphertextEnd],
            tag: self[tagStart..<tagEnd]
        )

        return try AES.GCM.open(sealedBox, using: key)
    }

    // MARK: - Compression

    /// Compressed data using gzip
    var gzipped: Data? {
        guard let compressed = try? (self as NSData).compressed(using: .zlib) else {
            return nil
        }

        return Data(referencing: compressed as CFData)
    }

    /// Decompressed data from gzip
    var gunzipped: Data? {
        guard let decompressed = try? (self as NSData).decompressed(using: .zlib) else {
            return nil
        }

        return Data(referencing: decompressed as CFData)
    }

    // MARK: - JSON

    /// Decode data to JSON object
    var jsonObject: Any? {
        return try? JSONSerialization.jsonObject(with: self, options: [])
    }

    /// Decode data to Codable type
    func decoded<T: Decodable>() throws -> T {
        return try JSONDecoder().decode(T.self, from: self)
    }

    /// Decode data to Codable type with custom date decoding strategy
    func decoded<T: Decodable>(
        dateDecodingStrategy: JSONDecoder.DateDecodingStrategy = .iso8601
    ) throws -> T {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = dateDecodingStrategy
        return try decoder.decode(T.self, from: self)
    }

    // MARK: - Utilities

    /// Bytes array
    var bytes: [UInt8] {
        return Array(self)
    }

    /// Chunk data into specified size
    func chunked(into size: Int) -> [Data] {
        guard size > 0 else { return [] }

        var chunks: [Data] = []
        var offset = 0

        while offset < self.count {
            let chunkSize = min(size, self.count - offset)
            let chunk = self.subdata(in: offset..<(offset + chunkSize))

            chunks.append(chunk)
            offset += chunkSize
        }

        return chunks
    }

    /// Pad data to specified length
    func padded(to length: Int, with padding: UInt8 = 0) -> Data {
        guard self.count < length else { return self }

        var result = self
        result.append(Data(repeating: padding, count: length - self.count))

        return result
    }

    /// Remove padding from data
    func removingPadding(_ padding: UInt8 = 0) -> Data {
        var end = self.endIndex

        while end > self.startIndex {
            let index = self.index(before: end)

            if self[index] == padding {
                end = index
            } else {
                break
            }
        }

        return self[self.startIndex..<end]
    }

    /// XOR with another data
    func xor(_ other: Data) -> Data {
        var result = Data()

        let bytes1 = self.bytes
        let bytes2 = other.bytes

        for i in 0..<min(bytes1.count, bytes2.count) {
            result.append(UInt8(bytes1[i] ^ bytes2[i]))
        }

        return result
    }

    /// Check if data starts with prefix
    func starts(with prefix: Data) -> Bool {
        guard self.count >= prefix.count else { return false }

        return self.prefix(prefix.count) == prefix
    }

    /// Check if data ends with suffix
    func ends(with suffix: Data) -> Bool {
        guard self.count >= suffix.count else { return false }

        return self.suffix(suffix.count) == suffix
    }

    /// Get data checksum (simple sum)
    var checksum: UInt8 {
        return self.bytes.reduce(0) { $0 &+ $1 }
    }

    /// CRC32 checksum
    var crc32: UInt32 {
        let polynomial: UInt32 = 0xEDB88320
        var crc: UInt32 = 0xFFFFFFFF

        for byte in self.bytes {
            crc ^= UInt32(byte)

            for _ in 0..<8 {
                if crc & 1 != 0 {
                    crc = (crc >> 1) ^ polynomial
                } else {
                    crc = crc >> 1
                }
            }
        }

        return crc ^ 0xFFFFFFFF
    }

    /// HMAC using SHA256
    func hmac(key: Data) -> Data {
        return Data(HMAC<SHA256>.authenticationCode(for: self, using: SymmetricKey(data: key)))
    }
}

// MARK: - Crypto Errors

enum CryptoError: Error {
    case invalidData
    case encryptionFailed
    case decryptionFailed
}

// MARK: - JSON Encoder Extensions

public extension Encodable {

    /// Encode to JSON data
    var jsonData: Data? {
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .iso8601
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]

        return try? encoder.encode(self)
    }

    /// Encode to JSON string
    var jsonString: String? {
        guard let data = jsonData else { return nil }
        return String(data: data, encoding: .utf8)
    }

    /// Encode to JSON data with custom date encoding strategy
    func jsonData(dateEncodingStrategy: JSONEncoder.DateEncodingStrategy = .iso8601) -> Data? {
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = dateEncodingStrategy

        return try? encoder.encode(self)
    }
}

// MARK: - JSON Decoder Extensions

public extension Data {

    /// Decode from JSON data
    static func from<T: Decodable>(json string: String) -> T? {
        guard let data = string.data(using: .utf8) else { return nil }

        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .iso8601

        return try? decoder.decode(T.self, from: data)
    }
}

// MARK: - Compression Types

public enum CompressionMethod {
    case zlib
    case gzip
    case lzma
    case lz4
}

// MARK: - Data+Compression Extensions

public extension Data {

    /// Compress data using specified method
    func compressed(using method: CompressionMethod) -> Data? {
        switch method {
        case .zlib:
            return (self as NSData).compressed(using: .zlib).flatMap { Data(referencing: $0 as CFData) }
        case .gzip:
            return (self as NSData).compressed(using: .gzip).flatMap { Data(referencing: $0 as CFData) }
        case .lzma, .lz4:
            // These would require additional libraries
            return nil
        }
    }

    /// Decompress data using specified method
    func decompressed(using method: CompressionMethod) -> Data? {
        switch method {
        case .zlib:
            return (self as NSData).decompressed(using: .zlib).flatMap { Data(referencing: $0 as CFData) }
        case .gzip:
            return (self as NSData).decompressed(using: .gzip).flatMap { Data(referencing: $0 as CFData) }
        case .lzma, .lz4:
            // These would require additional libraries
            return nil
        }
    }
}

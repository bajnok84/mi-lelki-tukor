package hu.mi.lelkitukor

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import java.security.SecureRandom
import java.util.Base64
import kotlinx.coroutines.flow.first

private val Context.vaultDataStore by preferencesDataStore(name = "mi_vault")

class VaultStore(private val context: Context) {
    private val saltKey = stringPreferencesKey("salt")
    private val ivKey = stringPreferencesKey("iv")
    private val payloadKey = stringPreferencesKey("payload")
    private val autoLockKey = stringPreferencesKey("auto_lock")
    private val cipher = PinVault()
    private var sessionPin: CharArray? = null

    suspend fun isConfigured(): Boolean = context.vaultDataStore.data.first()[saltKey] != null

    suspend fun loadAutoLock(): AutoLock =
        AutoLock.entries.firstOrNull { it.name == context.vaultDataStore.data.first()[autoLockKey] }
            ?: AutoLock.Immediate

    suspend fun saveAutoLock(policy: AutoLock) {
        context.vaultDataStore.edit { it[autoLockKey] = policy.name }
    }

    suspend fun create(pin: CharArray, confirmation: CharArray) {
        require(resetPin(pin, confirmation)) { "A két PIN-nek egyeznie kell, és négy számjegyűnek kell lennie." }
        persist(pin, vaultPayload(""))
        lock()
    }

    suspend fun unlock(pin: CharArray): String? {
        val values = context.vaultDataStore.data.first()
        return try {
            val salt = values[saltKey]?.decode() ?: return null
            val iv = values[ivKey]?.decode() ?: return null
            val payload = values[payloadKey]?.decode() ?: return null
            val clear = cipher.decrypt(pin, EncryptedVault(salt, iv, payload))
            try {
                val decoded = clear.toString(Charsets.UTF_8)
                if (!decoded.startsWith(VAULT_PREFIX)) return null
                lock()
                sessionPin = pin.copyOf()
                decoded.removePrefix(VAULT_PREFIX)
            } finally {
                clear.fill(0)
            }
        } catch (_: javax.crypto.AEADBadTagException) {
            null
        } catch (_: IllegalArgumentException) {
            null
        }
    }

    suspend fun reset(pin: CharArray, newPin: CharArray, confirmation: CharArray) {
        val oldContents = unlock(pin) ?: throw IllegalArgumentException("A jelenlegi PIN nem megfelelő.")
        require(resetPin(newPin, confirmation)) { "A két PIN-nek egyeznie kell, és négy számjegyűnek kell lennie." }
        persist(newPin, vaultPayload(oldContents))
        lock()
    }

    suspend fun save(contents: String) {
        val pin = sessionPin?.copyOf() ?: throw IllegalStateException("A PIN-széf zárolva van.")
        try {
            persist(pin, vaultPayload(contents))
        } finally {
            pin.fill('\u0000')
        }
    }

    fun lock() {
        sessionPin?.fill('\u0000')
        sessionPin = null
    }

    suspend fun clear() {
        lock()
        context.vaultDataStore.edit { it.clear() }
    }

    private suspend fun persist(pin: CharArray, plaintext: ByteArray) {
        try {
            val salt = ByteArray(16).also(SecureRandom()::nextBytes)
            val iv = ByteArray(12).also(SecureRandom()::nextBytes)
            val encrypted = cipher.encrypt(pin, plaintext, salt, iv)
            context.vaultDataStore.edit { values ->
                values[saltKey] = encrypted.salt.encode()
                values[ivKey] = encrypted.iv.encode()
                values[payloadKey] = encrypted.ciphertext.encode()
            }
        } finally {
            plaintext.fill(0)
        }
    }

    private fun ByteArray.encode(): String = Base64.getEncoder().encodeToString(this)
    private fun String.decode(): ByteArray = Base64.getDecoder().decode(this)

    private fun vaultPayload(contents: String): ByteArray = "$VAULT_PREFIX$contents".toByteArray(Charsets.UTF_8)

    private companion object {
        const val VAULT_PREFIX = "MI-vault-v1\n"
    }
}

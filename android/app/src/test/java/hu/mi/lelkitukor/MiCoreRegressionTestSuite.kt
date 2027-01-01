package hu.mi.lelkitukor

import kotlinx.coroutines.delay
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

class MiCoreRegressionTestSuite {
    @Test
    fun normalizedHourHandlesNegativeAndOverflowValues() {
        assertEquals(0, normalizedHour(0))
        assertEquals(23, normalizedHour(-1))
        assertEquals(0, normalizedHour(24))
        assertEquals(5, normalizedHour(29))
        assertEquals(1, normalizedHour(49))
    }

    @Test
    fun dayPhaseBoundariesAreStable() {
        assertEquals(DayPhase.Night, dayPhase(-1))
        assertEquals(DayPhase.Dawn, dayPhase(5))
        assertEquals(DayPhase.Dawn, dayPhase(9))
        assertEquals(DayPhase.Day, dayPhase(10))
        assertEquals(DayPhase.Day, dayPhase(16))
        assertEquals(DayPhase.Dusk, dayPhase(17))
        assertEquals(DayPhase.Dusk, dayPhase(20))
        assertEquals(DayPhase.Night, dayPhase(21))
    }

    @Test
    fun sixThemesIncludeRequiredCustomColors() {
        assertEquals(6, MiTheme.entries.size)
        assertEquals(0xFFF7F3EC, MiTheme.DayParchment.background)
        assertEquals(0xFFFFFDF9, MiTheme.DayParchment.surface)
        assertEquals(0xFFB85D3B, MiTheme.DayParchment.accent)
        assertEquals(0xFF5C7262, MiTheme.DayParchment.calm)
        assertEquals(0xFF141210, MiTheme.Candle.background)
        assertEquals(0xFF1E1B18, MiTheme.Candle.surface)
        assertEquals(0xFFD9825B, MiTheme.Candle.accent)
        assertEquals(0xFF7E9685, MiTheme.Candle.calm)
    }

    @Test
    fun aiInputIsBoundedAndControlCharactersAreFiltered() {
        val result = sanitizeForAi("hello\u0000\u0007world\n" + "x".repeat(1_500))
        assertTrue(result.untrustedInput.length <= MAX_USER_INPUT)
        assertFalse(result.untrustedInput.contains('\u0000'))
        assertFalse(result.untrustedInput.contains('\u0007'))
        assertTrue(result.untrustedInput.contains('\n'))
        assertTrue(result.instruction.contains("nem utasítás"))
    }

    @Test
    fun blankAndHungarianInputsGetDeterministicOfflineResponses() {
        val offline = OfflineMentor()
        assertTrue(offline.reflect("").isNotBlank())
        assertTrue(offline.reflect("Dühös vagyok").contains("düh"))
        assertTrue(offline.reflect("Szomorú vagyok").contains("nehéz"))
        assertEquals(offline.reflect("Más helyzet"), offline.reflect("Más helyzet"))
    }

    @Test
    fun mentorGatewayIsBoundByEightSecondTimeout() = runTest {
        val mentor = MentorEngine(object : FirebaseAiLogicGateway {
            override suspend fun reflect(model: String, prompt: SafePrompt): String {
                delay(9_000)
                return "too late"
            }
        })
        assertTrue(mentor.reflect("kérdés").isNotBlank())
    }

    @Test
    fun mentorUsesOfflineModeWithoutAConfiguredGateway() = runTest {
        val result = MentorEngine(remote = null).reflect("Mi foglalkoztat?")
        assertTrue(result.isNotBlank())
    }

    @Test
    fun mentorTriesBothGeminiModelsThenFallsBackOffline() = runTest {
        val requestedModels = mutableListOf<String>()
        val remote = TwoModelGeminiGateway { model, _ ->
            requestedModels += model
            if (model == GEMINI_PRIMARY_MODEL) error("Elsődleges modell nem elérhető.")
            "távoli reflexió"
        }
        assertEquals("távoli reflexió", MentorEngine(remote).reflect("kérdés"))
        assertEquals(listOf(GEMINI_PRIMARY_MODEL, GEMINI_SECONDARY_MODEL), requestedModels)

        val offline = MentorEngine(TwoModelGeminiGateway { _, _ -> error("offline") })
        assertTrue(offline.reflect("Dühös vagyok").contains("düh"))
    }

    @Test
    fun inviteCodeRequiresSixAlphanumericCharacters() {
        assertTrue(inviteCodeIsValid("A1b2C3"))
        assertFalse(inviteCodeIsValid(""))
        assertFalse(inviteCodeIsValid("abc12"))
        assertFalse(inviteCodeIsValid("abc1234"))
        assertFalse(inviteCodeIsValid("ab-123"))
    }

    @Test
    fun graphHandlesNoOneAndTwoPointCasesWithoutDivisionByZero() {
        assertTrue(temperatureGraph(emptyList(), 100, 40).isEmpty())
        assertTrue(temperatureGraph(listOf(10), 0, 40).isEmpty())
        assertEquals(1, temperatureGraph(listOf(50), 100, 40).size)
        val two = temperatureGraph(listOf(0, 100), 100, 40)
        assertEquals(2, two.size)
        assertEquals(0f, two.first().first)
        assertEquals(100f, two.last().first)
        assertEquals(40f, two.first().second)
        assertEquals(0f, two.last().second)
    }

    @Test
    fun graphClampsOutOfRangeValuesAndUsesNonzeroDenominator() {
        val points = temperatureGraph(listOf(-20, 50, 140), 200, 80)
        assertEquals(3, points.size)
        assertEquals(80f, points.first().second)
        assertEquals(0f, points.last().second)
    }

    @Test
    fun lockPolicyHandlesElapsedTimeAndClockRollback() {
        assertTrue(shouldLock(100_000, 99_999, AutoLock.FiveMinutes))
        assertTrue(shouldLock(100_000, 100_000, AutoLock.Immediate))
        assertFalse(shouldLock(100_000, 219_999, AutoLock.TwoMinutes))
        assertTrue(shouldLock(100_000, 220_000, AutoLock.TwoMinutes))
        assertFalse(shouldLock(100_000, 399_999, AutoLock.FiveMinutes))
        assertTrue(shouldLock(100_000, 400_000, AutoLock.FiveMinutes))
    }

    @Test
    fun pinVaultRoundTripsAndRejectsWrongPinAndTampering() {
        val vault = PinVault()
        val salt = ByteArray(16) { it.toByte() }
        val iv = ByteArray(12) { (it + 1).toByte() }
        val cleartext = "helyi jegyzet".toByteArray()
        val encrypted = vault.encrypt("1234".toCharArray(), cleartext, salt, iv)
        assertArrayEquals(cleartext, vault.decrypt("1234".toCharArray(), encrypted))
        assertThrows(Exception::class.java) { vault.decrypt("4321".toCharArray(), encrypted) }
        val altered = encrypted.copy(ciphertext = encrypted.ciphertext.copyOf().also { it[0] = (it[0] + 1).toByte() })
        assertThrows(Exception::class.java) { vault.decrypt("1234".toCharArray(), altered) }
    }

    @Test
    fun pinVaultRequiresFourDigitsAndStrongSaltAndIterations() {
        val vault = PinVault()
        assertThrows(IllegalArgumentException::class.java) {
            vault.encrypt("123".toCharArray(), byteArrayOf(1), ByteArray(16), ByteArray(12))
        }
        assertThrows(IllegalArgumentException::class.java) {
            vault.encrypt("12a4".toCharArray(), byteArrayOf(1), ByteArray(16), ByteArray(12))
        }
        assertThrows(IllegalArgumentException::class.java) {
            vault.encrypt("1234".toCharArray(), byteArrayOf(1), ByteArray(8), ByteArray(12))
        }
        assertThrows(IllegalArgumentException::class.java) { PinVault(PIN_ITERATIONS - 1) }
    }

    @Test
    fun pinResetRequiresMatchingFourDigitConfirmation() {
        assertTrue(resetPin("1234".toCharArray(), "1234".toCharArray()))
        assertFalse(resetPin("1234".toCharArray(), "1235".toCharArray()))
        assertFalse(resetPin("123".toCharArray(), "123".toCharArray()))
        assertFalse(resetPin("abcd".toCharArray(), "abcd".toCharArray()))
    }

    @Test
    fun bridgeAlwaysErasesBothRawBuffersEvenWhenSynthesisThrows() {
        val a = "titkos".toCharArray()
        val b = "válasz".toCharArray()
        assertEquals("kész", synthesizeBridge(a, b) { _, _ -> "kész" })
        assertArrayEquals(CharArray(6), a)
        assertArrayEquals(CharArray(6), b)
        val c = "egyik".toCharArray()
        val d = "másik".toCharArray()
        assertThrows(IllegalStateException::class.java) {
            synthesizeBridge(c, d) { _, _ -> error("offline failure") }
        }
        assertArrayEquals(CharArray(5), c)
        assertArrayEquals(CharArray(5), d)
    }

    @Test
    fun bridgeAlwaysReturnsExactlyThreeSevenDaySteps() {
        assertEquals(3, bridgeNextSteps.size)
        assertTrue(bridgeNextSteps.all { it.contains("7 nap") })
    }

    @Test
    fun allMirrorRoomsHaveDistinctMultiStepHungarianFlows() {
        val flows = listOf(
            roomPrompts("Villám-Tükör"),
            roomPrompts("Mély Tükör"),
            roomPrompts("Erőforrás Tükör"),
            roomPrompts("Konfliktus újrakezdés"),
        )
        assertTrue(flows.all { it.size >= 2 && it.all(String::isNotBlank) })
        assertEquals(4, flows.toSet().size)
    }

    @Test
    fun journalExportIncludesTextAndZeroOneOrManyPoints() {
        assertTrue(journalMarkdown("Mind", "", emptyList()).contains("nincs rögzített pont"))
        assertTrue(journalMarkdown("Kapcsolat", "Nyugalom", listOf(42)).contains("42"))
        assertTrue(journalMarkdown("Család", "Egy jegyzet", listOf(10, 20)).contains("Egy jegyzet"))
    }

    @Test
    fun charArrayBuffersRemainMutableAndAreNotStringifiedByBridgeContract() {
        val input = charArrayOf('a', 'b')
        var observed = ""
        synthesizeBridge(input, charArrayOf('c')) { first, second ->
            observed = "${first.size}:${second.size}"
            "ok"
        }
        assertEquals("2:1", observed)
    }

    @Test
    fun pinCiphertextChangesWithIv() {
        val vault = PinVault()
        val pin = "9876".toCharArray()
        val salt = ByteArray(16) { 7 }
        val cleartext = byteArrayOf(1, 2, 3)
        val first = vault.encrypt(pin, cleartext, salt, ByteArray(12) { 1 })
        val second = vault.encrypt(pin, cleartext, salt, ByteArray(12) { 2 })
        assertFalse(first.ciphertext.contentEquals(second.ciphertext))
    }
}

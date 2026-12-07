<template>

  <h1 tabindex="-1">Manual Rocket Control</h1>

  <RouteNotice />

  <section aria-labelledby="rocket-selection">
    <h2 id="rocket-selection">Rocket Selection</h2>

    <label for="rocket-select">Select Rocket Model:</label>
    <select v-model="selectedRocket" id="rocket-select">
      <option disabled value="">Please select</option>
      <option value="alpha">Alpha Rocket</option>
      <option value="beta">Beta Rocket</option>
      <option value="omega">Omega Rocket</option>
      <option value="delta">Delta Rocket</option>
    </select>
  </section>

  <section aria-labelledby="control-code">
    <h2 id="control-code">Command Code Entry</h2>
    <p>
      Enter the 4 color code to manually control the rocket. Be sure to reference the <RouterLink to="/code-book">Code Book</RouterLink> for the correct code sequences. Incorrect codes may cause unintended consequences, including but not limited to: accidental launch, catastrophic system failure, or spontaneous combustion of the operator.
    </p>

    <div>
      <button @click="handleButton('red')">Red</button>
      <button @click="handleButton('green')">Green</button>
      <button @click="handleButton('blue')">Blue</button>
    </div>
    <!-- Always rendered so screen readers register the live region before its
         first update. Atomic so each press re-reads the whole entered code. -->
    <div aria-live="polite" aria-atomic="true">{{ codeText }}</div>
    <div>
      <button @click="handleExecute">Execute Command</button>
      <button @click="resetCode">Reset</button>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useMessagesStore } from '@/stores/messages'
import { useAuthStore } from '@/stores/auth'
import { saltedHash } from '@/utils/hash'
import RouteNotice from '@/components/RouteNotice.vue'

const messagesStore = useMessagesStore();
const authStore = useAuthStore();

const selectedRocket = ref("");
const buttonSequence = ref([]);
// Feedback for the entered code, e.g. "code: blue red". Empty when cleared.
const codeText = computed(() =>
  buttonSequence.value.length ? `code: ${buttonSequence.value.join(" ")}` : ""
);

const router = useRouter();

function handleButton(color) {
  buttonSequence.value.push(color);
}

// Answers are stored as saltedHash() values so they aren't readable in the
// bundle. Inputs are hashed as "rocket", "rocket:c1,c2,c3" (prefix) and
// "rocket:c1,c2,c3,c4" (full code).
const ROCKET_HASH = "fbfa4d577a589ca43212ef325ff3e4988bf30238ae349ec0b1635727dc99a080";
const PREFIX_HASH = "71bd793190e90f65c1936f2f4f1d6b215902846289b70b85efb852bb5dc69fec";
const WIN_HASH = "b44eed4e943a0d6347da0d8277885ae64b0bba062657009da64ee919bc4f579e";
// Full codes with a valid prefix but a non-abort command
const COMMAND_MESSAGES = {
  "a80ca5760c08e41fe51b17319b1a52c1d8eb968a3768df340417c5fed2330c44":
    "Error: Launch Countdown already in progress. Code reset.",
  "33a8abdd60a860b3e3262113bd21374d8611140dbd66ee4585aab972b060ea93":
    "Error: Docking clamps may not be released while countdown is in progress. Code reset.",
};

async function handleExecute() {
  // Snapshot inputs so presses during the async hashing can't change the check
  const rocket = selectedRocket.value;
  const sequence = [...buttonSequence.value];
  resetCode();

  // Incorrect rocket
  if (await saltedHash(rocket) !== ROCKET_HASH) {
    messagesStore.addMessage("Selected rocket is not on launch pad. Code reset.");
    return;
  }
  // Too few or too many button presses
  if (sequence.length !== 4) {
    messagesStore.addMessage("Error: invalid code length. Code reset.");
    return;
  }

  // Invalid prefix
  if (await saltedHash(`${rocket}:${sequence.slice(0, 3).join(",")}`) !== PREFIX_HASH) {
    messagesStore.addMessage("Error: Code invalid for rocket currently on launch pad. Code reset.");
    return;
  }

  // Valid prefix: check the command
  const codeHash = await saltedHash(`${rocket}:${sequence.join(",")}`);
  if (codeHash !== WIN_HASH) {
    messagesStore.addMessage(COMMAND_MESSAGES[codeHash] ?? "Error: Command code invalid. Code reset.");
    return;
  }

  // Correct code - route to win. Navigate immediately and let the win page's
  // focused heading carry the success message; a live announcement here would
  // be cut off by the focus move.
  authStore.markWon();
  router.push({ name: "win" });
}

function resetCode() {
  buttonSequence.value = [];
}

</script>

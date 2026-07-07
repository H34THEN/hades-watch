import { TerminalPanel } from "@/components/terminal/TerminalPanel";
import { DICE_SAFETY_COPY } from "@/lib/mmo/dice/safety";
import {
  DICE_DAILY_EDICTS_CAP,
  DICE_DAILY_PARTICIPATION_SILVER,
  DICE_DAILY_PLAYS_PER_MODE,
  DICE_DAILY_SUCCESS_SILVER,
  DICE_MAX_STAKE,
  DICE_MIN_STAKE,
  DICE_STAKE_PRESETS,
} from "@/lib/mmo/dice/types";
import styles from "@/components/mmo/dice/dice.module.css";

export function DiceRulesPanel() {
  return (
    <div className="space-y-4 font-mono">
      <TerminalPanel title="dice.rules.safety">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Safety &amp; Economy</h2>
          <ul className={styles.rulesList}>
            <li>{DICE_SAFETY_COPY.body}</li>
            <li>{DICE_SAFETY_COPY.edicts}</li>
            <li>{DICE_SAFETY_COPY.notProphecy}</li>
            <li>{DICE_SAFETY_COPY.breaks}</li>
            <li>No real money, cash-out, crypto, NFTs, or purchasable odds.</li>
            <li>Rewarded games use server-side rolls. Practice preview rolls are client-side only.</li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.limits">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Daily Limits</h2>
          <ul className={styles.rulesList}>
            <li>
              {DICE_DAILY_PLAYS_PER_MODE} rewarded plays per day for Fates and Cerberus modes.
            </li>
            <li>One Daily Thread per local day — not rerollable after rewards grant.</li>
            <li>
              Daily Edict win/loss cap: {DICE_DAILY_EDICTS_CAP.toLocaleString()} Silver Edicts.
            </li>
            <li>
              Stakes: {DICE_MIN_STAKE}–{DICE_MAX_STAKE} Silver Edicts. Presets:{" "}
              {DICE_STAKE_PRESETS.join(", ")}.
            </li>
            <li>No negative balances. Insufficient Edicts block play.</li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.fates">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>The Threefold Throw (Fates)</h2>
          <ul className={styles.rulesList}>
            <li>Player and Fates each roll 3d6.</li>
            <li>Compare patterns first, then totals.</li>
            <li>Triple beats non-triple. Straights (1-2-3 or 4-5-6) trigger special results.</li>
            <li>Higher total wins when patterns do not decide.</li>
            <li>Exact tie becomes Thread Knot — no Edict movement.</li>
            <li>Close loss by one pip may trigger Measured Mercy (stake returned).</li>
            <li>
              Wins pay stake; major patterns may pay up to 2× stake. Losses forfeit stake unless
              mercy applies.
            </li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.cerberus">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Cerberus at the Gate</h2>
          <ul className={styles.rulesList}>
            <li>Cerberus reveals three gate values (Ash, Bone, Starved heads).</li>
            <li>Player rolls 3d6 — each die matched to one head.</li>
            <li>Beat a gate to pass. Match for Bargain. Lose for Bark Mark.</li>
            <li>3/3 passes: Three Heads Bow (2× stake).</li>
            <li>2/3 passes: Gate Passed (stake won).</li>
            <li>1/3 pass: Bone Toll Paid (half stake lost).</li>
            <li>0/3 passes: full stake lost.</li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.daily">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Daily Thread</h2>
          <ul className={styles.rulesList}>
            <li>No stake. One challenge per local day.</li>
            <li>Seeded target roll; player rolls 3d6. Higher or equal total succeeds.</li>
            <li>
              Participation: {DICE_DAILY_PARTICIPATION_SILVER} Silver Edicts always. Success bonus:{" "}
              {DICE_DAILY_SUCCESS_SILVER} Silver Edicts.
            </li>
            <li>Missing days is fine. Resume without streak shame.</li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.practice">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Practice Table</h2>
          <ul className={styles.rulesList}>
            <li>No Edicts lost or gained on preview rolls.</li>
            <li>Complete tutorial once for the Learned the Bones badge.</li>
            <li>Repeatable practice — no farming.</li>
          </ul>
        </div>
      </TerminalPanel>

      <TerminalPanel title="dice.rules.future">
        <div className={styles.rulesSection}>
          <h2 className={styles.rulesSectionTitle}>Coming Soon</h2>
          <ul className={styles.rulesList}>
            <li>
              <strong>Charon&apos;s Crossing</strong> — safe, standard, and deep river crossings with
              transparent odds.
            </li>
            <li>
              <strong>High Omen Table</strong> — weekly capped challenge with larger fictional
              rewards and visible cooldowns.
            </li>
          </ul>
        </div>
      </TerminalPanel>
    </div>
  );
}

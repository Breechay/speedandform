// Pure, read-only product policy. No database or device side effects.
export const DEFAULT_POLICY = Object.freeze({strengthReviewDays:14, trainingReviewDays:21});
export function disciplineState(d, policyDays) {
  // A safety restriction always wins, including on a completed or missing program.
  if (d.safetyHold) return "safety_hold";
  if (d.paused) return "paused";
  if (d.completed) return "completed";
  if (!d.assigned) return "awaiting_program";
  // Unknown coverage is not evidence of inactivity. Assignment age prevents new-plan flags.
  if (d.coverageKnown && Number.isFinite(d.daysSinceEvidence) &&
      Number.isFinite(d.daysSinceAssigned) &&
      d.daysSinceEvidence >= policyDays && d.daysSinceAssigned >= policyDays)
    return "review_needed";
  return "active";
}
export function athleteExperience(input, policy = DEFAULT_POLICY) {
  const running = disciplineState(input.running, policy.trainingReviewDays);
  const strength = disciplineState(input.strength, policy.strengthReviewDays);
  const direction = input.goalRequestPending ? "request_pending" :
    input.publishedRoadmap ? (input.goalNeedsReview ? "review_goal" : "roadmap") :
    input.existingGoal ? "confirm_goal" : "discover_goal";
  const coach = [];
  if (running === "review_needed") coach.push("review_running_schedule");
  if (strength === "review_needed") coach.push("review_strength_schedule");
  if (running === "safety_hold" || strength === "safety_hold") coach.push("review_readiness");
  if (input.goalRequestPending) coach.push("review_goal_request");
  return {
    tabs: {form:true, strength:true},
    running, strength, direction, coach,
    week: running === "safety_hold" || strength === "safety_hold" ? "show_restrictions" :
      running === "paused" || strength === "paused" ? "show_remaining_schedule_and_pause" :
      running === "review_needed" || strength === "review_needed" ? "offer_training_update" :
      running === "active" || strength === "active" ? "show_schedule" : "show_next_action",
    strengthAction: strength === "safety_hold" ? "contact_coach" :
      strength === "paused" ? "request_resume" :
      strength === "active" ? "view_program" :
      strength === "review_needed" ? "update_training" : "explore_or_request_program",
    // Presentation is not authorization. Do not grant training services here.
    canStartPrescribedStrength: strength === "active" && input.strength.entitled === true,
    // This policy never writes to a plan or resumes a pause.
    automaticWrites: []
  };
}
export function runningProgression({safetyHold, raceProtected, evidence, prerequisite, readiness}) {
  if (safetyHold || raceProtected) return "coach_review";
  if (evidence === "unknown") return "retain_calendar_review_demand";
  if (prerequisite && evidence === "not_met") return "propose_repeat_demand";
  if (evidence === "met" && readiness === "ready") return "consider_progression";
  return "retain_calendar";
}
export function strengthProgression({safetyHold, evidence, readiness, extendedBreak}) {
  if (safetyHold || extendedBreak) return "coach_review";
  if (evidence === "unknown" || evidence === "partial" || readiness !== "ready") return "retain_last_established_dose";
  return evidence === "met" ? "consider_progression" : "retain_last_established_dose";
}

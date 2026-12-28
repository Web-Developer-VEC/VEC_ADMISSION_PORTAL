

const KEY = "vecApplicationProgress";

export const getProgress = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
};

const saveProgress = (progress) => {
  localStorage.setItem(KEY, JSON.stringify(progress));
};

// Application Initiated is the default state.
// Call this when the student starts filling the form.
export const markInProgress = () => {
  const progress = getProgress();

  if (progress.status === "submitted") return;

  saveProgress({
    ...progress,
    status: "in_progress",
  });
};

// Call ONLY after successful backend submission.
export const markSubmitted = (applicationNo, submittedDate) => {
  const progress = getProgress();

  saveProgress({
    ...progress,
    status: "submitted",
    applicationNo: applicationNo || "",
    submittedDate: submittedDate || new Date().toISOString(),
  });
};

// Reset for testing.
export const resetProgress = () => {
  localStorage.removeItem(KEY);
};
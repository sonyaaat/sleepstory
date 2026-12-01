// "Larger text" on the patient screens: a setting kept on this device (Demo Day feedback: bigger text,
// older adults). The look of the app doesn't change; text and spacing on the patient screens get 15% bigger.

export const TEXT_SIZE_KEY = "sleepsnap-text-size";

/** Runs before the page paints, so a saved "large" setting doesn't flash at the normal size first. */
export const TEXT_SIZE_SCRIPT = `try{if(localStorage.getItem("${TEXT_SIZE_KEY}")==="large")document.documentElement.dataset.textSize="large"}catch(e){}`;

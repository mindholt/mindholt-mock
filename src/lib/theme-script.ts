/**
 * Inline <head> script, run before first paint: MindHolt Warm Stone Light is the
 * default theme; apply dark mode only when explicitly chosen by the user.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("mindholt-mock:theme");document.documentElement.dataset.theme=t==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}try{var n=navigator,p=(n.userAgentData&&n.userAgentData.platform)||n.platform||"";if(/mac/i.test(p)&&!(n.maxTouchPoints>1))document.documentElement.dataset.mac=""}catch(e){}`;

// Theme slideshow. To add a theme, copy one <figure> line in the Themes section.
const track = document.querySelector(".slides"), total = track.children.length;
const count = document.getElementById("count"), play = document.getElementById("play");
let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const current = () => Math.round(track.scrollLeft / track.clientWidth);
const show = () => count.textContent = (current() + 1) + " / " + total;
const go = i => track.scrollTo({left: (i + total) % total * track.clientWidth});
document.getElementById("prev").onclick = () => go(current() - 1);
document.getElementById("next").onclick = () => go(current() + 1);
play.onclick = () => { playing = !playing; play.textContent = playing ? "Pause" : "Play"; };
play.textContent = playing ? "Pause" : "Play";
track.addEventListener("scroll", show);
document.querySelector(".controls").hidden = false;
show();
setInterval(() => { if (playing && !track.matches(":hover, :focus")) go(current() + 1); }, 5000);

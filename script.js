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

// Download counter. GitHub counts the downloads of files attached to Releases.
// Installer: a file with "Setup" in its name. Update: a file whose name starts with "APM_Update".
// Until such a file exists, the button keeps its link in index.html and no number is shown.
fetch("https://api.github.com/repos/BiLLFOX23/Allen-s-PC-Monitoring-Utility/releases?per_page=100")
  .then(reply => reply.ok ? reply.json() : Promise.reject(reply.status))
  .then(releases => {
    const published = releases.filter(r => !r.draft && !r.prerelease)
      .sort((a, b) => b.published_at.localeCompare(a.published_at));
    const files = published.flatMap(r => r.assets);
    for (const [id, pattern] of [["setup", /setup/i], ["update", /^APM_Update/i]]) {
      const matches = files.filter(f => pattern.test(f.name));
      if (!matches.length) continue;
      const total = matches.reduce((sum, f) => sum + f.download_count, 0);
      document.getElementById(id).href = matches[0].browser_download_url; // newest release
      const label = document.getElementById(id + "-count");
      label.textContent = total.toLocaleString("en") + (total === 1 ? " download" : " downloads");
      label.hidden = false;
    }
  })
  .catch(() => {}); // if GitHub can't be reached, the buttons still work

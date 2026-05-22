const DEFAULT_TAGS = [
  { key: "S", type: "level_start", label: "Start", color: "#3fb984" },
  { key: "E", type: "level_end", label: "End", color: "#ef6b73" },
  { key: "F", type: "finish", label: "Finish", color: "#e2b84d" },
  { key: "R", type: "reward", label: "Reward", color: "#7bd88f" },
  { key: "G", type: "good_gate", label: "Good Gate", color: "#6ba7ef" },
  { key: "B", type: "bad_gate", label: "Bad Gate", color: "#ef8a6b" },
  { key: "O", type: "obstacle", label: "Obstacle", color: "#d95864" },
  { key: "N", type: "new_mechanic", label: "New Mech", color: "#a98bea" },
  { key: "C", type: "choice_pair", label: "Choice", color: "#73c7d8" },
  { key: "P", type: "power_up", label: "Power Up", color: "#f2cf63" },
  { key: "H", type: "hazard_combo", label: "Hazard", color: "#cf5f7e" },
  { key: "X", type: "fail", label: "Fail", color: "#8e4d57" },
  { key: "M", type: "memo", label: "Memo", color: "#b7c1cc" },
];

const LANES = ["unknown", "left", "center", "right", "multi"];
const INTENSITIES = ["low", "mid", "high"];
const STORAGE_KEY = "play-video-tagging-tool:draft";
const DRAFT_SCHEMA_VERSION = 2;
const CORE_TAG_TYPES = new Set(["level_start", "level_end", "finish"]);
const DEFAULT_DIFFICULTY = {
  targetEventDensity: 0.28,
  targetDangerDensity: 0.1,
  safeIntroTarget: 6,
  targetMaxGap: 6,
  targetRewardRatio: 1.5,
};
const MERGE_WINDOW = 0.8;

const els = {
  video: document.querySelector("#video"),
  videoInput: document.querySelector("#videoInput"),
  draftInput: document.querySelector("#draftInput"),
  playButton: document.querySelector("#playButton"),
  backFineButton: document.querySelector("#backFineButton"),
  backButton: document.querySelector("#backButton"),
  forwardButton: document.querySelector("#forwardButton"),
  forwardFineButton: document.querySelector("#forwardFineButton"),
  speedSelect: document.querySelector("#speedSelect"),
  timeReadout: document.querySelector("#timeReadout"),
  currentLevelBadge: document.querySelector("#currentLevelBadge"),
  quickTags: document.querySelector("#quickTags"),
  undoButton: document.querySelector("#undoButton"),
  timeline: document.querySelector("#timeline"),
  zoomRange: document.querySelector("#zoomRange"),
  eventCount: document.querySelector("#eventCount"),
  statsTab: document.querySelector("#statsTab"),
  eventsTab: document.querySelector("#eventsTab"),
  previewTab: document.querySelector("#previewTab"),
  helpTab: document.querySelector("#helpTab"),
  saveState: document.querySelector("#saveState"),
  gameNameInput: document.querySelector("#gameNameInput"),
  projectIdInput: document.querySelector("#projectIdInput"),
  baseSpeedInput: document.querySelector("#baseSpeedInput"),
  emptySelection: document.querySelector("#emptySelection"),
  tagEditor: document.querySelector("#tagEditor"),
  editTime: document.querySelector("#editTime"),
  editType: document.querySelector("#editType"),
  editLevel: document.querySelector("#editLevel"),
  editLane: document.querySelector("#editLane"),
  editIntensity: document.querySelector("#editIntensity"),
  editValueText: document.querySelector("#editValueText"),
  editConfidence: document.querySelector("#editConfidence"),
  editNote: document.querySelector("#editNote"),
  applyEditButton: document.querySelector("#applyEditButton"),
  deleteTagButton: document.querySelector("#deleteTagButton"),
  exportDraftButton: document.querySelector("#exportDraftButton"),
  tagList: document.querySelector("#tagList"),
  tagLibraryForm: document.querySelector("#tagLibraryForm"),
  tagLabelInput: document.querySelector("#tagLabelInput"),
  tagTypeInput: document.querySelector("#tagTypeInput"),
  tagKeyInput: document.querySelector("#tagKeyInput"),
  tagColorInput: document.querySelector("#tagColorInput"),
  newTagDefinitionButton: document.querySelector("#newTagDefinitionButton"),
  saveTagButton: document.querySelector("#saveTagButton"),
  deleteTagDefinitionButton: document.querySelector("#deleteTagDefinitionButton"),
};

let state = {
  videoFileName: "",
  tags: cloneDefaultTags(),
  events: [],
  selectedId: null,
  selectedTagType: "level_start",
  createdAt: new Date().toISOString(),
};

let dirty = false;

function cloneDefaultTags() {
  return DEFAULT_TAGS.map((tag) => ({ ...tag }));
}

function projectTags() {
  if (!Array.isArray(state.tags) || !state.tags.length) state.tags = cloneDefaultTags();
  return state.tags;
}

function normalizeTagType(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function normalizeShortcut(value) {
  return String(value || "").trim().slice(0, 1).toUpperCase();
}

function normalizeColor(value) {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : "#73c7d8";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tagByType(type) {
  return projectTags().find((tag) => tag.type === type) || { key: "", type, label: type, color: "#87919a" };
}

function pad(value) {
  return String(Math.floor(value)).padStart(2, "0");
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00.0";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${pad(mins)}:${secs.toFixed(1).padStart(4, "0")}`;
}

function roundTime(value) {
  return Math.max(0, Math.round(value * 10) / 10);
}

function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function sortedEvents() {
  return [...state.events].sort((a, b) => a.time - b.time || a.id.localeCompare(b.id));
}

function currentLevelAt(time = els.video.currentTime) {
  const starts = sortedEvents().filter((event) => event.type === "level_start" && event.time <= time);
  if (!starts.length) return 1;
  return starts[starts.length - 1].level;
}

function defaultLevelForNewTag(type) {
  if (type === "level_start") {
    const maxLevel = state.events.reduce((max, event) => Math.max(max, event.level), 0);
    return maxLevel + 1;
  }
  return currentLevelAt();
}

function markDirty(value = true) {
  dirty = value;
  els.saveState.textContent = dirty ? "Unsaved" : "Saved";
}

function addTag(type) {
  const event = {
    id: newId("evt"),
    level: defaultLevelForNewTag(type),
    time: roundTime(els.video.currentTime),
    type,
    lane: type === "choice_pair" ? "multi" : "unknown",
    intensity: "low",
    valueText: "",
    confidence: 3,
    note: "",
  };
  state.events.push(event);
  state.selectedId = event.id;
  markDirty();
  render();
}

function updateSelected(values) {
  const index = state.events.findIndex((event) => event.id === state.selectedId);
  if (index === -1) return;
  state.events[index] = { ...state.events[index], ...values };
  markDirty();
  render();
}

function deleteSelected() {
  if (!state.selectedId) return;
  state.events = state.events.filter((event) => event.id !== state.selectedId);
  state.selectedId = null;
  markDirty();
  render();
}

function undoLastTag() {
  const last = sortedEvents().at(-1);
  if (!last) return;
  state.events = state.events.filter((event) => event.id !== last.id);
  state.selectedId = null;
  markDirty();
  render();
}

function stepVideo(delta) {
  els.video.currentTime = Math.max(0, Math.min(els.video.duration || 0, els.video.currentTime + delta));
  renderTransport();
}

function getProject() {
  return {
    id: els.projectIdInput.value.trim() || "ref_runner_001",
    gameName: els.gameNameInput.value.trim() || "Reference Runner",
    videoFileName: state.videoFileName,
    createdAt: state.createdAt,
  };
}

function buildRawTags() {
  return {
    schemaVersion: 1,
    project: getProject(),
    events: sortedEvents(),
  };
}

function levelBounds() {
  const starts = sortedEvents().filter((event) => event.type === "level_start");
  return starts.map((start) => {
    const end = sortedEvents().find(
      (event) => event.type === "level_end" && event.level === start.level && event.time >= start.time,
    );
    return {
      level: start.level,
      startTime: start.time,
      endTime: end?.time ?? els.video.duration ?? start.time,
    };
  });
}

function relativeEventsForLevel(level, startTime, endTime) {
  return sortedEvents()
    .filter((event) => event.level === level && event.time >= startTime && event.time <= endTime)
    .map((event) => ({ ...event, relativeTime: roundTime(event.time - startTime) }));
}

function calculateProfiles() {
  return levelBounds().map(({ level, startTime, endTime }) => {
    const duration = Math.max(0, roundTime(endTime - startTime));
    const events = relativeEventsForLevel(level, startTime, endTime);
    const densityEvents = events.filter((event) => !["level_start", "level_end", "finish"].includes(event.type));
    const intervals = densityEvents.slice(1).map((event, index) => roundTime(event.relativeTime - densityEvents[index].relativeTime));
    const rewardCount = events.filter((event) => ["reward", "good_gate", "power_up"].includes(event.type)).length;
    const dangerCount = events.filter((event) => ["obstacle", "bad_gate", "hazard_combo", "fail"].includes(event.type)).length;
    const goodGateCount = events.filter((event) => event.type === "good_gate").length;
    const badGateCount = events.filter((event) => event.type === "bad_gate").length;
    const firstDanger = events.find((event) => ["obstacle", "bad_gate", "hazard_combo", "fail"].includes(event.type));
    const finish = events.find((event) => event.type === "finish");
    const maxEmptyGap = intervals.length ? Math.max(...intervals) : 0;
    const eventCount = densityEvents.length;
    const cfg = DEFAULT_DIFFICULTY;
    const eventDensityScore = clamp01(eventCount / Math.max(1, duration) / cfg.targetEventDensity);
    const dangerDensityScore = clamp01(dangerCount / Math.max(1, duration) / cfg.targetDangerDensity);
    const earlyDangerScore = firstDanger ? 1 - clamp01(firstDanger.relativeTime / cfg.safeIntroTarget) : 0;
    const badGateScore = badGateCount / Math.max(1, goodGateCount + badGateCount);
    const emptyGapPenalty = clamp01(maxEmptyGap / cfg.targetMaxGap);
    const rewardReliefScore = clamp01(rewardCount / Math.max(1, dangerCount) / cfg.targetRewardRatio);
    const difficultyScore = clamp01(
      eventDensityScore * 0.25 +
        dangerDensityScore * 0.3 +
        earlyDangerScore * 0.2 +
        badGateScore * 0.15 +
        emptyGapPenalty * 0.1 -
        rewardReliefScore * 0.15,
    );

    return {
      level,
      startTime,
      endTime,
      duration,
      finishTime: finish ? finish.time : null,
      eolDuration: finish ? roundTime(endTime - finish.time) : null,
      eventCount,
      firstEventTime: densityEvents[0]?.relativeTime ?? null,
      firstChoiceTime: events.find((event) => ["choice_pair", "good_gate", "bad_gate"].includes(event.type))?.relativeTime ?? null,
      firstObstacleTime: events.find((event) => ["obstacle", "hazard_combo"].includes(event.type))?.relativeTime ?? null,
      avgEventInterval: intervals.length ? roundTime(intervals.reduce((sum, value) => sum + value, 0) / intervals.length) : 0,
      maxEmptyGap,
      rewardCount,
      dangerCount,
      goodGateCount,
      badGateCount,
      rewardToDangerRatio: roundTime(rewardCount / Math.max(1, dangerCount)),
      difficultyScore: Math.round(difficultyScore * 100) / 100,
    };
  });
}

function buildLevelProfile() {
  return {
    schemaVersion: 1,
    sourceProjectId: getProject().id,
    levels: calculateProfiles(),
  };
}

function valueNumber(text) {
  const match = String(text || "").match(/[-+]?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function beatBase(event, index) {
  return {
    id: `beat_${String(index + 1).padStart(3, "0")}`,
    time: event.relativeTime,
    z: Math.round(event.relativeTime * Number(els.baseSpeedInput.value || 8) * 100) / 100,
    lane: event.lane,
    intensity: event.intensity,
  };
}

function beatFromEvent(event, index, eolDuration = null) {
  const base = beatBase(event, index);
  if (event.type === "reward") return { ...base, type: "reward_line", pattern: event.lane === "center" ? "center_line" : "lane_line" };
  if (event.type === "good_gate") return { ...base, type: "positive_gate", pattern: "single_positive", goodValue: valueNumber(event.valueText) };
  if (event.type === "bad_gate") return { ...base, type: "negative_gate", pattern: "single_negative", badValue: valueNumber(event.valueText) };
  if (event.type === "choice_pair") return { ...base, type: "gate_choice", pattern: "good_vs_bad", lane: "multi" };
  if (event.type === "obstacle") return { ...base, type: "obstacle_pattern", pattern: "single_lane_block", difficulty: event.intensity === "high" ? 0.8 : event.intensity === "mid" ? 0.5 : 0.2 };
  if (event.type === "hazard_combo") return { ...base, type: "obstacle_combo", pattern: "clustered_hazards", difficulty: 0.7 };
  if (event.type === "new_mechanic") return { ...base, type: "safe_new_mechanic_intro", pattern: "intro_with_space" };
  if (event.type === "power_up") return { ...base, type: "power_up_pickup", pattern: "single_pickup" };
  if (event.type === "finish") return { ...base, type: "end_sequence", pattern: "multiplier_steps", duration: eolDuration };
  return null;
}

function mergedBeat(first, second, index) {
  const types = [first.type, second.type].sort().join("+");
  const base = { ...beatBase(first, index), sourceEventIds: [first.id, second.id] };
  if (types === "bad_gate+good_gate") {
    const good = first.type === "good_gate" ? first : second;
    const bad = first.type === "bad_gate" ? first : second;
    return {
      ...base,
      type: "gate_choice",
      pattern: "good_vs_bad",
      lane: "multi",
      goodValue: valueNumber(good.valueText),
      badValue: valueNumber(bad.valueText),
      intensity: first.intensity === "high" || second.intensity === "high" ? "high" : "mid",
    };
  }
  if (types === "obstacle+reward") {
    return {
      ...base,
      type: "lure_then_danger",
      pattern: "reward_line_into_obstacle",
      lane: first.lane === second.lane ? first.lane : "multi",
      intensity: second.type === "obstacle" ? second.intensity : first.intensity,
    };
  }
  if (types === "new_mechanic+reward") {
    return {
      ...base,
      type: "safe_new_mechanic_intro",
      pattern: "intro_with_reward",
      lane: first.lane === second.lane ? first.lane : "multi",
    };
  }
  if (types === "obstacle+obstacle") {
    return {
      ...base,
      type: "obstacle_combo",
      pattern: "two_step_obstacles",
      lane: first.lane === second.lane ? first.lane : "multi",
      difficulty: 0.65,
    };
  }
  return null;
}

function buildBeatsFromEvents(events, eolDuration) {
  const beats = [];
  let index = 0;
  for (let i = 0; i < events.length; i += 1) {
    const current = events[i];
    const next = events[i + 1];
    if (next && next.relativeTime - current.relativeTime <= MERGE_WINDOW) {
      const merged = mergedBeat(current, next, index);
      if (merged) {
        beats.push(merged);
        i += 1;
        index += 1;
        continue;
      }
    }
    const beat = beatFromEvent(current, index, eolDuration);
    if (beat) {
      beats.push(beat);
      index += 1;
    }
  }
  return beats;
}

function buildUnityBeats() {
  const profiles = calculateProfiles();
  return {
    schemaVersion: 1,
    sourceProjectId: getProject().id,
    runnerProfile: {
      baseSpeed: Number(els.baseSpeedInput.value || 8),
      timeToDistanceMode: "constant_speed",
    },
    levels: levelBounds().map(({ level, startTime, endTime }) => {
      const profile = profiles.find((item) => item.level === level);
      const events = relativeEventsForLevel(level, startTime, endTime).filter(
        (event) => !["level_start", "level_end", "fail", "memo"].includes(event.type),
      );
      const beats = buildBeatsFromEvents(events, profile?.eolDuration ?? null);
      return {
        level,
        duration: roundTime(endTime - startTime),
        beats,
      };
    }),
  };
}

function buildSummaryCsv() {
  const headers = [
    "level",
    "duration",
    "first_event",
    "first_obstacle",
    "avg_event_interval",
    "reward_count",
    "danger_count",
    "good_gate_count",
    "bad_gate_count",
    "eol_duration",
    "difficulty_score",
  ];
  const rows = calculateProfiles().map((profile) => [
    profile.level,
    profile.duration,
    profile.firstEventTime ?? "",
    profile.firstObstacleTime ?? "",
    profile.avgEventInterval,
    profile.rewardCount,
    profile.dangerCount,
    profile.goodGateCount,
    profile.badGateCount,
    profile.eolDuration ?? "",
    profile.difficultyScore,
  ]);
  return [headers, ...rows].map((row) => row.join(",")).join("\n");
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function renderTransport() {
  els.playButton.textContent = els.video.paused ? "Play" : "Pause";
  els.timeReadout.textContent = `${formatTime(els.video.currentTime)} / ${formatTime(els.video.duration)}`;
  els.currentLevelBadge.textContent = `Lv. ${currentLevelAt()}`;
  const playhead = document.querySelector(".timeline-playhead");
  if (playhead) {
    const duration = els.video.duration || Math.max(60, sortedEvents().at(-1)?.time || 60);
    playhead.style.left = `${(els.video.currentTime / duration) * 100}%`;
  }
}

function renderQuickTags() {
  els.quickTags.innerHTML = projectTags()
    .map(
      (tag) =>
        `<button class="tag-button" type="button" data-type="${tag.type}" style="--tag-color:${tag.color}"><span>${escapeHtml(tag.label)}</span><kbd>${escapeHtml(tag.key || "-")}</kbd></button>`,
    )
    .join("");
}

function renderTagLibrary() {
  els.tagList.innerHTML = projectTags()
    .map((tag) => {
      const selected = tag.type === state.selectedTagType ? " selected" : "";
      const core = CORE_TAG_TYPES.has(tag.type) ? " core" : "";
      return `<button class="tag-list-item${selected}${core}" type="button" data-type="${tag.type}" style="--tag-color:${tag.color}">
        <span class="tag-swatch"></span>
        <span class="tag-list-label">${escapeHtml(tag.label)}</span>
        <span class="tag-list-meta">${escapeHtml(tag.key || "-")} / ${escapeHtml(tag.type)}</span>
      </button>`;
    })
    .join("");
  const selected = projectTags().find((tag) => tag.type === state.selectedTagType) || projectTags()[0];
  if (!selected) return;
  state.selectedTagType = selected.type;
  els.tagLabelInput.value = selected.label;
  els.tagTypeInput.value = selected.type;
  els.tagTypeInput.disabled = CORE_TAG_TYPES.has(selected.type);
  els.tagKeyInput.value = selected.key || "";
  els.tagColorInput.value = normalizeColor(selected.color);
  els.deleteTagDefinitionButton.disabled = CORE_TAG_TYPES.has(selected.type);
}

function renderEditor() {
  const selected = state.events.find((event) => event.id === state.selectedId);
  els.emptySelection.hidden = Boolean(selected);
  els.tagEditor.hidden = !selected;
  if (!selected) return;
  if (!projectTags().some((tag) => tag.type === selected.type)) {
    els.editType.insertAdjacentHTML("beforeend", `<option value="${selected.type}">${selected.type}</option>`);
  }
  els.editTime.value = selected.time;
  els.editType.value = selected.type;
  els.editLevel.value = selected.level;
  els.editLane.value = selected.lane;
  els.editIntensity.value = selected.intensity;
  els.editValueText.value = selected.valueText;
  els.editConfidence.value = selected.confidence;
  els.editNote.value = selected.note;
}

function renderTimeline() {
  const duration = els.video.duration || Math.max(60, sortedEvents().at(-1)?.time || 60);
  const width = Math.max(els.timeline.clientWidth, duration * 18 * Number(els.zoomRange.value));
  const bands = levelBounds()
    .map((level) => {
      const left = (level.startTime / duration) * width;
      const bandWidth = Math.max(3, ((level.endTime - level.startTime) / duration) * width);
      return `<div class="level-band" style="left:${left}px;width:${bandWidth}px"><span>Lv. ${level.level}</span></div>`;
    })
    .join("");
  const markers = sortedEvents()
    .map((event) => {
      const tag = tagByType(event.type);
      const left = (event.time / duration) * width;
      const title = `${formatTime(event.time)} ${event.type} Lv.${event.level}`;
      const selected = event.id === state.selectedId ? " selected" : "";
      return `<button class="timeline-marker${selected}" data-id="${event.id}" title="${title}" style="left:${left}px;background:${tag.color}"></button>`;
    })
    .join("");
  els.timeline.innerHTML = `<div class="timeline-track" style="width:${width}px">${bands}${markers}<div class="timeline-playhead"></div></div>`;
  renderTransport();
}

function pill(type) {
  const tag = tagByType(type);
  return `<span class="type-pill" style="background:${tag.color}">${type}</span>`;
}

function renderStats() {
  const profiles = calculateProfiles();
  if (!profiles.length) {
    els.statsTab.innerHTML = "<p>레벨 시작 태그(S)를 찍으면 통계가 계산됩니다.</p>";
    return;
  }
  els.statsTab.innerHTML = `<table>
    <thead><tr><th>Level</th><th>Duration</th><th>Events</th><th>First Event</th><th>First Choice</th><th>First Obstacle</th><th>Avg Gap</th><th>Max Gap</th><th>Reward</th><th>Danger</th><th>EOL</th><th>Difficulty</th></tr></thead>
    <tbody>${profiles
      .map(
        (p) => `<tr><td>${p.level}</td><td>${p.duration}</td><td>${p.eventCount}</td><td>${p.firstEventTime ?? ""}</td><td>${p.firstChoiceTime ?? ""}</td><td>${p.firstObstacleTime ?? ""}</td><td>${p.avgEventInterval}</td><td>${p.maxEmptyGap}</td><td>${p.rewardCount}</td><td>${p.dangerCount}</td><td>${p.eolDuration ?? ""}</td><td>${p.difficultyScore}</td></tr>`,
      )
      .join("")}</tbody></table>`;
}

function renderEvents() {
  const rows = sortedEvents()
    .map(
      (event) => `<tr class="${event.id === state.selectedId ? "selected-row" : ""}" data-id="${event.id}">
        <td>${formatTime(event.time)}</td><td>Lv. ${event.level}</td><td>${pill(event.type)}</td><td>${event.lane}</td><td>${event.intensity}</td><td>${event.valueText}</td><td>${event.confidence}</td><td>${event.note}</td>
      </tr>`,
    )
    .join("");
  els.eventsTab.innerHTML = `<table><thead><tr><th>Time</th><th>Level</th><th>Type</th><th>Lane</th><th>Intensity</th><th>Value</th><th>Conf.</th><th>Note</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function renderPreview() {
  els.previewTab.innerHTML = `<pre>${JSON.stringify(buildUnityBeats(), null, 2)}</pre>`;
}

function renderHelp() {
  const shortcutLabel = projectTags()
    .filter((tag) => tag.key)
    .map((tag) => tag.key)
    .join("/");
  const items = [
    ["Space", "Play / Pause"],
    ["J", "-0.5s"],
    ["L", "+0.5s"],
    ["Shift+J", "-0.1s"],
    ["Shift+L", "+0.1s"],
    [shortcutLabel || "-", "Add mapped tag"],
    ["Z", "Undo last tag"],
    ["Delete", "Delete selected tag"],
    ["Enter", "Focus selected tag time"],
    ["?", "Open shortcuts tab"],
  ];
  els.helpTab.innerHTML = `<div class="help-grid">${items.map(([key, label]) => `<div class="help-item"><kbd>${key}</kbd><span>${label}</span></div>`).join("")}</div>`;
}

function selectTagDefinition(type) {
  const tag = projectTags().find((item) => item.type === type);
  if (!tag) return;
  state.selectedTagType = tag.type;
  renderTagLibrary();
}

function prepareNewTagDefinition() {
  state.selectedTagType = "";
  els.tagLabelInput.value = "";
  els.tagTypeInput.value = "";
  els.tagTypeInput.disabled = false;
  els.tagKeyInput.value = "";
  els.tagColorInput.value = "#73c7d8";
  els.deleteTagDefinitionButton.disabled = true;
  document.querySelectorAll(".tag-list-item").forEach((item) => item.classList.remove("selected"));
}

function saveTagDefinition() {
  const selectedType = state.selectedTagType;
  const type = normalizeTagType(els.tagTypeInput.value);
  const label = els.tagLabelInput.value.trim();
  const key = normalizeShortcut(els.tagKeyInput.value);
  const color = normalizeColor(els.tagColorInput.value);
  if (!type || !label) return;
  if (CORE_TAG_TYPES.has(selectedType) && selectedType !== type) return;
  const tags = projectTags();
  const selectedIndex = tags.findIndex((tag) => tag.type === selectedType);
  const existingIndex = tags.findIndex((tag) => tag.type === type);
  if (selectedIndex !== -1 && selectedType !== type && existingIndex !== -1) return;
  if (key) {
    tags.forEach((tag) => {
      if (tag.type !== type && tag.key?.toLowerCase() === key.toLowerCase()) tag.key = "";
    });
  }
  if (selectedIndex !== -1 && selectedType !== type) {
    state.events = state.events.map((event) => (event.type === selectedType ? { ...event, type } : event));
    tags[selectedIndex] = { key, type, label, color };
  } else if (existingIndex !== -1) {
    tags[existingIndex] = { ...tags[existingIndex], key, label, color };
  } else {
    tags.push({ key, type, label, color });
  }
  state.selectedTagType = type;
  markDirty();
  render();
}

function deleteTagDefinition() {
  const type = state.selectedTagType;
  if (CORE_TAG_TYPES.has(type)) return;
  const tags = projectTags();
  const index = tags.findIndex((tag) => tag.type === type);
  if (index === -1) return;
  tags.splice(index, 1);
  state.selectedTagType = tags[0]?.type || "level_start";
  markDirty();
  render();
}

function render() {
  els.eventCount.textContent = `${state.events.length} events`;
  setupSelect(els.editType, projectTags().map((tag) => tag.type));
  renderQuickTags();
  renderTagLibrary();
  renderEditor();
  renderTimeline();
  renderStats();
  renderEvents();
  renderPreview();
  renderHelp();
}

function buildDraft() {
  return {
    schemaVersion: DRAFT_SCHEMA_VERSION,
    project: getProject(),
    baseSpeed: Number(els.baseSpeedInput.value) || 8,
    tags: projectTags(),
    events: state.events,
    createdAt: state.createdAt,
    updatedAt: new Date().toISOString(),
    videoFileName: state.videoFileName,
  };
}

function applyDraft(draft) {
  els.gameNameInput.value = draft.project?.gameName || "Reference Runner";
  els.projectIdInput.value = draft.project?.id || "ref_runner_001";
  els.baseSpeedInput.value = draft.baseSpeed || 8;
  const tags = Array.isArray(draft.tags) && draft.tags.length ? draft.tags : cloneDefaultTags();
  state = {
    videoFileName: draft.videoFileName || draft.project?.videoFileName || "",
    tags: tags.map((tag) => ({
      key: normalizeShortcut(tag.key),
      type: normalizeTagType(tag.type),
      label: String(tag.label || tag.type || "Tag").trim(),
      color: normalizeColor(tag.color),
    })).filter((tag) => tag.type && tag.label),
    events: Array.isArray(draft.events) ? draft.events : [],
    selectedId: null,
    selectedTagType: "level_start",
    createdAt: draft.createdAt || draft.project?.createdAt || new Date().toISOString(),
  };
  if (!state.tags.length) state.tags = cloneDefaultTags();
  state.selectedTagType = state.tags[0]?.type || "level_start";
  markDirty(false);
  render();
}

function saveDraft() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(buildDraft()));
  markDirty(false);
}

function loadDraft() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  applyDraft(JSON.parse(raw));
}

function exportDraftFile() {
  const projectId = getProject().id.replace(/[^a-z0-9_-]+/gi, "_") || "project";
  download(`${projectId}.draft.json`, JSON.stringify(buildDraft(), null, 2), "application/json");
  markDirty(false);
}

function importDraftFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    try {
      applyDraft(JSON.parse(String(reader.result || "{}")));
    } catch {
      window.alert("Draft file could not be read.");
    }
  });
  reader.readAsText(file);
}

function resetProject() {
  state = {
    videoFileName: "",
    tags: cloneDefaultTags(),
    events: [],
    selectedId: null,
    selectedTagType: "level_start",
    createdAt: new Date().toISOString(),
  };
  els.video.removeAttribute("src");
  els.video.load();
  markDirty();
  render();
}

function setupSelect(select, values) {
  select.innerHTML = values.map((value) => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
}

function setup() {
  setupSelect(els.editType, projectTags().map((tag) => tag.type));
  setupSelect(els.editLane, LANES);
  setupSelect(els.editIntensity, INTENSITIES);
  render();

  els.videoInput.addEventListener("change", () => {
    const file = els.videoInput.files?.[0];
    if (!file) return;
    state.videoFileName = file.name;
    els.video.src = URL.createObjectURL(file);
    markDirty();
    render();
  });
  els.video.addEventListener("timeupdate", renderTransport);
  els.video.addEventListener("durationchange", render);
  els.video.addEventListener("play", renderTransport);
  els.video.addEventListener("pause", renderTransport);
  els.playButton.addEventListener("click", () => (els.video.paused ? els.video.play() : els.video.pause()));
  els.backFineButton.addEventListener("click", () => stepVideo(-0.1));
  els.backButton.addEventListener("click", () => stepVideo(-0.5));
  els.forwardButton.addEventListener("click", () => stepVideo(0.5));
  els.forwardFineButton.addEventListener("click", () => stepVideo(0.1));
  els.speedSelect.addEventListener("change", () => {
    els.video.playbackRate = Number(els.speedSelect.value);
  });
  els.quickTags.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-type]");
    if (button) addTag(button.dataset.type);
  });
  els.tagList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-type]");
    if (button) selectTagDefinition(button.dataset.type);
  });
  els.newTagDefinitionButton.addEventListener("click", prepareNewTagDefinition);
  els.tagLibraryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    saveTagDefinition();
  });
  els.deleteTagDefinitionButton.addEventListener("click", deleteTagDefinition);
  els.undoButton.addEventListener("click", undoLastTag);
  els.timeline.addEventListener("click", (event) => {
    const marker = event.target.closest(".timeline-marker");
    if (!marker) return;
    state.selectedId = marker.dataset.id;
    const selected = state.events.find((item) => item.id === state.selectedId);
    if (selected) els.video.currentTime = selected.time;
    render();
  });
  els.eventsTab.addEventListener("click", (event) => {
    const row = event.target.closest("tr[data-id]");
    if (!row) return;
    state.selectedId = row.dataset.id;
    render();
  });
  els.zoomRange.addEventListener("input", renderTimeline);
  els.tagEditor.addEventListener("submit", (event) => {
    event.preventDefault();
    updateSelected({
      time: roundTime(Number(els.editTime.value)),
      type: els.editType.value,
      level: Math.max(1, Number(els.editLevel.value || 1)),
      lane: els.editLane.value,
      intensity: els.editIntensity.value,
      valueText: els.editValueText.value.trim(),
      confidence: Number(els.editConfidence.value),
      note: els.editNote.value.trim(),
    });
  });
  els.deleteTagButton.addEventListener("click", deleteSelected);
  document.querySelector("#newProjectButton").addEventListener("click", resetProject);
  document.querySelector("#saveButton").addEventListener("click", saveDraft);
  document.querySelector("#loadButton").addEventListener("click", loadDraft);
  els.exportDraftButton.addEventListener("click", exportDraftFile);
  els.draftInput.addEventListener("change", () => {
    importDraftFile(els.draftInput.files?.[0]);
    els.draftInput.value = "";
  });
  document.querySelector("#exportRawButton").addEventListener("click", () => download("raw_tags.json", JSON.stringify(buildRawTags(), null, 2), "application/json"));
  document.querySelector("#exportProfileButton").addEventListener("click", () => download("level_profile.json", JSON.stringify(buildLevelProfile(), null, 2), "application/json"));
  document.querySelector("#exportBeatsButton").addEventListener("click", () => download("unity_beats.json", JSON.stringify(buildUnityBeats(), null, 2), "application/json"));
  document.querySelector("#exportCsvButton").addEventListener("click", () => download("summary.csv", buildSummaryCsv(), "text/csv"));
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((item) => item.classList.toggle("active", item === tab));
      document.querySelectorAll(".tab-page").forEach((page) => page.classList.toggle("active", page.id === `${tab.dataset.tab}Tab`));
    });
  });
  [els.gameNameInput, els.projectIdInput, els.baseSpeedInput].forEach((input) => {
    input.addEventListener("input", () => {
      markDirty();
      renderPreview();
    });
  });
  window.addEventListener("keydown", (event) => {
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (event.key === " ") {
      event.preventDefault();
      els.video.paused ? els.video.play() : els.video.pause();
      return;
    }
    if (event.key === "J") return stepVideo(-0.1);
    if (event.key === "L") return stepVideo(0.1);
    if (event.key.toLowerCase() === "j") return stepVideo(-0.5);
    if (event.key.toLowerCase() === "l") return stepVideo(0.5);
    if (event.key.toLowerCase() === "z") return undoLastTag();
    if (event.key === "Delete") return deleteSelected();
    if (event.key === "Enter" && state.selectedId) return els.editTime.focus();
    if (event.key === "?") document.querySelector('[data-tab="help"]').click();
    const tag = projectTags().find((item) => item.key && item.key.toLowerCase() === event.key.toLowerCase());
    if (tag) addTag(tag.type);
  });
}

setup();

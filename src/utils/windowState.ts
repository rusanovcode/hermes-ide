import { availableMonitors, getCurrentWindow } from "@tauri-apps/api/window";
import { LogicalSize, LogicalPosition } from "@tauri-apps/api/dpi";
import { setSetting } from "../api/settings";

let saveTimer: ReturnType<typeof setTimeout> | null = null;

/** Restore saved window size/position from settings, then start tracking changes. */
export async function restoreWindowState(settings: Record<string, string>): Promise<void> {
  const win = getCurrentWindow();

  const rawW = parseInt(settings.window_width || "", 10);
  const rawH = parseInt(settings.window_height || "", 10);
  const x = parseInt(settings.window_x || "", 10);
  const y = parseInt(settings.window_y || "", 10);

  await win.show().catch(() => {});
  await win.unminimize().catch(() => {});

  if (rawW > 0 && rawH > 0) {
    const w = Math.max(rawW, 600);
    const h = Math.max(rawH, 400);
    await win.setSize(new LogicalSize(w, h));
  }
  if (!isNaN(x) && !isNaN(y)) {
    const size = {
      width: rawW > 0 ? Math.max(rawW, 600) : 1280,
      height: rawH > 0 ? Math.max(rawH, 400) : 820,
    };
    const pos = await clampWindowPosition(x, y, size.width, size.height);
    await win.setPosition(new LogicalPosition(pos.x, pos.y));
  }

  await win.setFocus().catch(() => {});
  startTracking();
}

async function clampWindowPosition(
  x: number,
  y: number,
  width: number,
  height: number,
): Promise<{ x: number; y: number }> {
  try {
    const monitors = await availableMonitors();
    if (monitors.length === 0) return { x: 40, y: 40 };

    const areas = monitors.map((monitor) => ({
      x: Math.round(monitor.workArea.position.x / monitor.scaleFactor),
      y: Math.round(monitor.workArea.position.y / monitor.scaleFactor),
      width: Math.round(monitor.workArea.size.width / monitor.scaleFactor),
      height: Math.round(monitor.workArea.size.height / monitor.scaleFactor),
    }));

    const visible = areas.some((area) => {
      const right = x + Math.min(width, 240);
      const bottom = y + Math.min(height, 120);
      return right > area.x && bottom > area.y && x < area.x + area.width && y < area.y + area.height;
    });
    if (visible) return { x, y };

    const area = areas[0];
    const maxX = Math.max(area.x, area.x + area.width - Math.min(width, area.width));
    const maxY = Math.max(area.y, area.y + area.height - Math.min(height, area.height));
    return {
      x: Math.min(Math.max(x, area.x + 20), maxX),
      y: Math.min(Math.max(y, area.y + 20), maxY),
    };
  } catch {
    return { x: 40, y: 40 };
  }
}

function startTracking(): void {
  const win = getCurrentWindow();

  const save = () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        const size = await win.innerSize();
        const pos = await win.outerPosition();
        const factor = await win.scaleFactor();
        // Convert physical to logical
        const lw = Math.round(size.width / factor);
        const lh = Math.round(size.height / factor);
        const lx = Math.round(pos.x / factor);
        const ly = Math.round(pos.y / factor);

        setSetting("window_width", String(lw)).catch(() => {});
        setSetting("window_height", String(lh)).catch(() => {});
        setSetting("window_x", String(lx)).catch(() => {});
        setSetting("window_y", String(ly)).catch(() => {});
      } catch {
        /* window may be closing */
      }
    }, 500);
  };

  win.onResized(save);
  win.onMoved(save);
}

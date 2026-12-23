import { FLOORS, floorFromRoom } from "@/config/locations";

const COLS = 6;
const UPPER = FLOORS.filter((f) => f !== "Basement" && f !== "Ground").reverse(); // 5th … 1st
const ROWS = [...UPPER, "Ground"];
const DOOR = [2, 3]; // ground floor columns taken by the door
const x = (col: number) => 68 + col * 18;
const y = (row: number) => 12 + row * 14;

/**
 * The student's hostel as a small flat drawing. Their window is lit while they have an open complaint.
 * The floor comes from the room number. The caption says the same in words, so colour is not needed.
 */
export function HostelAtNight({ room, open }: { room: string | null; open: number }) {
  const floor = floorFromRoom(room) ?? "Ground";
  const row = Math.max(0, ROWS.indexOf(floor));
  const number = Number(room?.match(/\d+$/)?.[0] ?? 0);
  let col = number % COLS;
  if (row === ROWS.length - 1 && DOOR.includes(col)) col = 1;
  const lit = open > 0;
  const where = room ? `Room ${room}` : "Your room";
  const count = open === 1 ? "1 open complaint" : `${open} open complaints`;

  return (
    <figure>
      <svg viewBox="0 0 240 106" className="mx-auto block h-36 w-full" aria-hidden="true">
        {/* sky: a crescent and three stars */}
        <path d="M205 14a11 11 0 1 0 13 15 9 9 0 0 1-13-15Z" className="fill-violet-fg" />
        <path d="M24 20h3M25.5 18.5v3M42 46h3M43.5 44.5v3M214 60h3M215.5 58.5v3" className="stroke-text-muted" strokeWidth="1" />
        {/* roof, walls, ground */}
        <rect x="56" y="3" width="128" height="4" rx="1" className="fill-border" />
        <rect x="60" y="7" width="120" height="93" className="fill-surface stroke-border" />
        {ROWS.map((name, r) =>
          Array.from({ length: COLS }, (_, c) =>
            (r === ROWS.length - 1 && DOOR.includes(c)) || (lit && r === row && c === col) ? null : (
              <rect key={`${name}-${c}`} x={x(c)} y={y(r)} width="12" height="8" rx="1" className="fill-window" />
            ),
          ),
        )}
        <rect x="110" y="82" width="20" height="18" rx="1" className="fill-window" />
        {lit && (
          <g>
            <rect x={x(col) - 2.5} y={y(row) - 2.5} width="17" height="13" rx="2" className="fill-none stroke-lit" />
            <rect x={x(col)} y={y(row)} width="12" height="8" rx="1" className="fill-lit" />
            <path d={`M${x(col) + 6} ${y(row)}v8M${x(col)} ${y(row) + 4}h12`} className="stroke-lit-line" strokeWidth="1" />
          </g>
        )}
        <path d="M14 100.5h212" className="stroke-border" />
      </svg>
      <figcaption className="mt-1 text-center text-sm">
        {lit ? (
          <span className="font-bold text-lit-text">{where} is lit: {count}</span>
        ) : (
          <span className="text-text-muted">{where} is dark: no open complaints</span>
        )}
      </figcaption>
    </figure>
  );
}

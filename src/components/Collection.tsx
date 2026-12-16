"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { WorldMap, type Pin } from "@/components/WorldMap";
import { foods, kinds } from "@/data/kinds";
import { allPeriods } from "@/data/periods";
import { matching, noFilters, readFilters, writeFilters, type Entry, type Filters } from "@/lib/filters";
import { shortRange } from "@/lib/describe";
import { continents } from "@/lib/map";

/** Starts from the filters in the address, so coming back from a dossier finds the same list. */
export function Collection({ entries }: { entries: Entry[] }) {
  const params = useSearchParams();
  return <Browser entries={entries} start={readFilters(new URLSearchParams(params.toString()))} />;
}

export function Browser({ entries, start = noFilters }: { entries: Entry[]; start?: Filters }) {
  const [filters, setFilters] = useState(start);
  const [open, setOpen] = useState(Boolean(start.place || start.eats || start.kind));
  const shown = matching(entries, filters);

  const change = (changes: Partial<Filters>) => {
    const next = { ...filters, ...changes };
    setFilters(next);
    const query = writeFilters(next);
    history.replaceState(history.state, "", location.pathname + (query && `?${query}`));
  };

  return (
    <>
      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        <label className="field">
          Find a dinosaur
          <input type="search" value={filters.q} onChange={(event) => change({ q: event.target.value })} placeholder="T. rex" autoComplete="off" spellCheck={false} enterKeyHint="search" />
        </label>
        <fieldset className="periods">
          <legend>Period</legend>
          {allPeriods.map(({ name }) => (
            <button key={name} type="button" className={`band ${name.toLowerCase()}`} aria-pressed={filters.period === name} onClick={() => change({ period: filters.period === name ? "" : name })}>
              {name}
            </button>
          ))}
        </fieldset>
        <WorldMap pins={onePinPerPlace(shown)} place={filters.place} onPick={(name) => change({ place: filters.place === name ? "" : name })} />
        {/* Only on phones. Wider screens have room to show the choices. */}
        <button type="button" className="more" aria-expanded={open} aria-controls="choices" onClick={() => setOpen(!open)}>
          {open ? "Fewer filters" : "Place, food and group"}
        </button>
        <div className="choices" id="choices" data-open={open || undefined}>
          <Choice label="Found in" any="Anywhere" value={filters.place} options={continents.map((name) => [name, name])} onChange={(place) => change({ place })} />
          <Choice label="Food" any="Any food" value={filters.eats} options={Object.entries(foods) as [keyof typeof foods, string][]} onChange={(eats) => change({ eats })} />
          <Choice label="Group" any="Any group" value={filters.kind} options={Object.entries(kinds) as [keyof typeof kinds, string][]} onChange={(kind) => change({ kind })} />
        </div>
      </form>

      <div className="found">
        <p role="status">{shown.length === 1 ? "1 animal" : `${shown.length || "No"} animals`}</p>
        {writeFilters(filters) && (
          <button type="button" className="button" onClick={() => change(noFilters)}>
            Clear filters
          </button>
        )}
      </div>

      {allPeriods.map(({ name }) => {
        const group = shown.filter(({ period }) => period === name);
        if (!group.length) return null;
        return (
          <section key={name} className={`collection plate-${name.toLowerCase()}`}>
            <h2 className={`band ${name.toLowerCase()}`}>{name}</h2>
            <ul>
              {group.map((entry) => (
                <li key={entry.slug}>
                  <Link href={`/dinosaurs/${entry.slug}`}>
                    <Image src={`/plates/${entry.slug}.webp`} alt="" width={1200} height={800} />
                    <strong>{entry.name}</strong>
                    <span className={`dates band ${name.toLowerCase()}`}>{shortRange(entry.from, entry.to)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

/** Animals from one quarry would otherwise draw the same dot many times over. */
const onePinPerPlace = (shown: Entry[]): Pin[] => [...new Map(shown.flatMap(({ period, sites }) => sites.map((site) => [`${period} ${site}`, { period, sites: [site] }]))).values()];

type ChoiceProps<T extends string> = { label: string; any: string; value: T | ""; options: [T, string][]; onChange: (value: T | "") => void };

function Choice<T extends string>({ label, any, value, options, onChange }: ChoiceProps<T>) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value as T | "")}>
        <option value="">{any}</option>
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

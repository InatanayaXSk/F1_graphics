"""Fetch genuine qualifying laps; no synthetic fallback.
Run: python scripts/fastf1_telemetry.py (requires fastf1 and numpy).
Positions are racing lines, flattened and scaled to published lap lengths.
"""
import json
from pathlib import Path
import fastf1
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'fastf1_cache'
CACHE.mkdir(exist_ok=True)
fastf1.Cache.enable_cache(str(CACHE))
CIRCUITS = {
    'monza': ('Italian Grand Prix', 'Autodromo Nazionale Monza', 'Italy', 5793, 11,
              'https://www.formula1.com/en/racing/2023/italy/circuit'),
    'monaco': ('Monaco Grand Prix', 'Circuit de Monaco', 'Monaco', 3337, 19,
               'https://www.formula1.com/en/racing/2023/monaco/circuit'),
}

def fetch_lap(key, spec):
    event, name, country, length, corners, source = spec
    session = fastf1.get_session(2023, event, 'Q')
    session.load(weather=False, messages=False)
    lap = session.laps.pick_fastest()
    tel = lap.get_telemetry().dropna(subset=['X', 'Y', 'Speed', 'Time'])
    duration = lap.LapTime.total_seconds()
    t = tel.Time.dt.total_seconds().to_numpy()
    inside = (t > 0) & (t < duration)
    times = np.r_[0, t[inside], duration]
    x = np.interp(times, t, tel.X) / 10
    y = np.interp(times, t, tel.Y) / 10
    x -= x[0]
    y -= y[0]
    closure_error = float(np.hypot(x[-1], y[-1]))
    if closure_error > 50:
        raise ValueError(f'{key}: lap endpoints differ by {closure_error:.1f} m')
    x[-1], y[-1] = 0, 0
    distance = np.r_[0, np.cumsum(np.hypot(np.diff(x), np.diff(y))) ]
    keep = np.r_[True, np.diff(distance) > 0.001]
    distance, x, y, times = distance[keep], x[keep], y[keep], times[keep]
    scale = length / distance[-1]
    distance *= scale
    x *= scale
    y *= scale
    at = np.linspace(0, length, int(np.ceil(length / 4)) + 1)
    sample_times = np.interp(at, distance, times)
    samples = []
    for i, d in enumerate(at):
        tm = sample_times[i]
        nearest = int(np.clip(np.searchsorted(t, tm), 0, len(t) - 1))
        row = tel.iloc[nearest]
        samples.append({
            'distance': round(float(d), 5), 'time': round(float(tm), 5),
            'x': round(float(np.interp(d, distance, x)), 4),
            'y': 0, 'z': round(float(np.interp(d, distance, y)), 4),
            'speed': round(float(np.interp(tm, t, tel.Speed)), 2),
            'throttle': round(float(np.interp(tm, t, tel.Throttle)), 1),
            'brake': 100 if bool(row.Brake) else 0,
            'gear': int(row.nGear), 'rpm': int(np.interp(tm, t, tel.RPM)),
            'drs': int(row.DRS) in (10, 12, 14),
        })
    return {
        'circuit_id': key, 'name': name, 'country': country, 'year': 2023,
        'session': 'Qualifying - fastest lap', 'driver': str(lap.Driver),
        'lap_time': f'{int(duration // 60)}:{duration % 60:06.3f}',
        'lap_seconds': duration, 'length_meters': length, 'corners': corners,
        'source_url': source, 'telemetry_source': 'https://docs.fastf1.dev/',
        'position_scale': round(float(scale), 6),
        'geometry_note': 'Recorded racing line, flattened and scaled to published lap length. Road width and scenery are illustrative; not a circuit survey.',
        'samples': samples,
    }

if __name__ == '__main__':
    data = {'source': f'FastF1 {fastf1.__version__}: 2023 qualifying telemetry',
            'circuits': {key: fetch_lap(key, spec) for key, spec in CIRCUITS.items()}}
    target = ROOT / 'src/data/fastf1-circuits.json'
    target.write_text(json.dumps(data, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
    for key, circuit in data['circuits'].items():
        print(key, circuit['driver'], circuit['lap_time'], len(circuit['samples']), 'samples')

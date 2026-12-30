---
title: Stair-step waveform generator
summary: An analog circuit that steps through 2.5 V, 1.5 V and 0.5 V on repeat, using two 555 timers and op-amps. Designed, simulated and built on a breadboard.
tools: [KiCad, SPICE, Analog Discovery 2]
order: 5
cover: ../../assets/stair-wave-breadboard.jpg
coverAlt: Breadboard circuit wired to an Analog Discovery 2
repo: https://github.com/lukeholiver/Stair-Wave-Generator
repoLabel: KiCad files on GitHub
facts:
  - { value: '3', label: voltage steps per cycle }
  - { value: '4%', label: 'largest voltage error, measured' }
  - { value: 0.546 s, label: 'measured period, against a 1 s target' }
  - { value: 5–7 µF, label: 'what my 10 µF timing capacitors acted like' }
---

## Overview

The goal of this lab was a waveform that holds 2.5 V for a quarter second, 1.5 V for half a second and 0.5 V for a quarter second, then repeats. I designed the circuit, calculated every component value, simulated it in KiCad, then built it on a breadboard and measured it with an Analog Discovery 2.

The voltages came out close to target. The timing didn't, and working out why was the most useful part of the project.

## How it works

The staircase is three simpler signals added together:

1. **A 555 timer** running freely makes a 1 V pulse that lasts the first 0.75 s of each cycle.
2. **A second 555 timer**, triggered by the first, adds another 1 V for the first 0.25 s.
3. **A constant 0.5 V** sets the lowest step.

An op-amp adds the three signals. Its output is negative, so a second op-amp flips it back.

![Schematic with the two 555 timers, the power supply, and the summing and inverting amplifiers](../../assets/stair-wave-schematic.png)

## Triggering the second timer

The second timer needs a very short trigger. If the trigger lasted longer than 0.25 s, the pulse would never end on time.

I used a MOSFET to pull the trigger pin low, with a small capacitor and resistor on its gate. From the datasheet's lowest threshold voltage, the MOSFET stays on for at most 1.6 ms, far less than 0.25 s.

## Simulation

![Simulated output stepping between 2.5, 1.5 and 0.5 volts](../../assets/stair-wave-simulation.png)

The simulated voltages were within 1% of the target, and the period came out at 0.943 s. The timer model appears to switch at slightly different voltages from an ideal 555, which would explain the shorter period.

## Measured results

<figure class="chart">
<svg viewBox="0 0 480 278" role="img" aria-label="Output voltage over one second. The measured output reaches the same three levels as the target but completes its cycle in 0.546 seconds instead of 1 second.">
<g font-size="13" fill="#a9a9ad" stroke-width="1"><path d="M44 250.0H464" stroke="#434347"/><text x="36" y="254.0" text-anchor="end">0 V</text><path d="M44 173.3H464" stroke="#434347"/><text x="36" y="177.3" text-anchor="end">1 V</text><path d="M44 96.7H464" stroke="#434347"/><text x="36" y="100.7" text-anchor="end">2 V</text><path d="M44 20.0H464" stroke="#434347"/><text x="36" y="24.0" text-anchor="end">3 V</text><text x="44" y="270" text-anchor="middle">0 s</text><text x="254" y="270" text-anchor="middle">0.5 s</text><text x="464" y="270" text-anchor="end">1 s</text></g>
<path d="M44.0 58.3 L149.0 58.3 L149.0 135.0 L359.0 135.0 L359.0 211.7 L464.0 211.7" fill="none" stroke="#a9a9ad" stroke-width="2" stroke-dasharray="5 4"/>
<path d="M44.0 50.7 L121.3 50.7 L121.3 130.4 L216.6 130.4 L216.6 210.9 L273.3 210.9 L273.3 50.7 L350.6 50.7 L350.6 130.4 L445.9 130.4 L445.9 210.9 L464.0 210.9" fill="none" stroke="#ff5a4d" stroke-width="2" stroke-linejoin="round"/>
<g font-size="13" fill="#f1f1ef"><text x="48" y="42.7">Measured</text><text x="362" y="228.7">Target</text></g>
</svg>
<figcaption>Target and measured output over one second. The measured line is drawn from the levels and step times I recorded.</figcaption>
</figure>

| | Target | Simulated | Measured |
|---|---|---|---|
| High step | 2.50 V | 2.51 V | 2.60 V |
| Middle step | 1.50 V | 1.50 V | 1.56 V |
| Low step | 0.50 V | 0.504 V | 0.510 V |
| Period | 1.000 s | 0.943 s | 0.546 s |

The real circuit ran almost twice as fast as designed. I put the measured times and the actual resistor values back into the timing equations, and they pointed to capacitors of 5–7 µF instead of 10 µF. That matched my professor's note that the kit's 10 µF capacitors act more like 6 µF.

## What I'd do next

- Measure each capacitor before choosing the timing resistors.
- Swap the timing capacitors and measure the period again.

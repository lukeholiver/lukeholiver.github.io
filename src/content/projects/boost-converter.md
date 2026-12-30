---
title: Boost converter
summary: A 5 V to 12 V converter driven by a 555 timer. I designed the board layout, and the finished converter met every spec when we measured it.
tools: [KiCad, SPICE, Oscilloscope]
order: 3
cover: ../../assets/boost-converter.jpg
coverAlt: Assembled blue boost converter board with its red LED lit
repo: https://github.com/lukeholiver/Boost-Converter
repoLabel: KiCad files on GitHub
boards:
  - { label: 3D model, model: /models/boost-converter.glb, poster: ../../assets/boost-converter-render.png, alt: Top view of the boost converter board }
facts:
  - { value: 5 → 12 V, label: input to output }
  - { value: 97 mV, label: 'measured ripple, limit 120 mV' }
  - { value: 501 Hz, label: 'measured switching frequency, target 500 Hz' }
  - { value: 84%, label: measured duty cycle }
---

## Overview

A boost converter turns a low voltage into a higher one. This one raises 5 V to 12 V to light an LED, using a 555 timer to control the switching.

It was a three-person project for a circuits course. **I designed the PCB layout** in KiCad, taught my teammates to solder, took measurements with an oscilloscope and wrote the discussion and conclusion. Jake Woodside calculated the component values, soldered and took measurements. Dylan Gorecki ran the simulations and helped with the calculations and soldering.

![Assembled boost converter board under test, with its LED lit](../../assets/boost-converter.jpg)

## How it works

1. **The timer switches a MOSFET on**, which connects the inductor to ground. Current builds up and stores energy in the inductor.
2. **The MOSFET turns off.** The inductor pushes its energy through a diode at a higher voltage than the supply.
3. **A capacitor smooths the output** and supplies the load while the inductor recharges.

This repeats about 500 times a second. A potentiometer adjusts the timing, which sets the output voltage.

![Schematic with the 555 timer, inductor, MOSFET, diode and output capacitor](../../assets/boost-converter-schematic.png)

## Layout

The board is 51 × 36 mm. Wide traces carry the current through the inductor, MOSFET, diode and output capacitor, while the timing signals use thinner ones. The back is almost entirely ground.

![Front copper layer, with wide traces along the power path](../../assets/boost-converter-layout.png)

Headers bring out the timer signal and the output voltage, so both can be measured without probing the parts directly.

## Choosing the values

- **Inductor charging time:** the load uses 109 µJ per cycle, so the 33 mH inductor has to charge for at least 1.72 ms to store enough energy.
- **Duty cycle:** at 500 Hz, that works out to about 86%.
- **Output capacitor:** keeping the ripple under 1% needs at least 74 µF. We used 100 µF.

## Measured results

![Oscilloscope trace of the output, varying between 11.95 and 12.05 volts](../../assets/boost-converter-vout.png)

![Oscilloscope trace of the timer signal, with a 1.996 ms period and an 84.22% duty cycle](../../assets/boost-converter-pwm.png)

| | Required | Measured |
|---|---|---|
| Lowest output | at least 11.88 V | 11.95 V |
| Highest output | at most 12.12 V | 12.05 V |
| Ripple | at most 120 mV | 97 mV |
| Frequency | about 500 Hz | 500.89 Hz |
| Duty cycle | 50% to 90% | 84.22% |

The simulation settled higher, at about 12.7 V. It used idealized parts and left the potentiometer at 5 kΩ, while the real board needed about 4.2 kΩ to reach 12 V at 500 Hz.

## What we'd do next

Choose the timing resistor and capacitor so that the potentiometer's middle setting gives 500 Hz.

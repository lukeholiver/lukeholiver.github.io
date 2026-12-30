---
title: Power distribution board
summary: A board I designed that takes one 4S LiPo battery and powers a competition robot's actuators, cameras and LiDAR, plus a second board to test it.
tools: [KiCad, ESP32-S3]
order: 2
featured: true
cover: ../../assets/power-pdb.png
coverAlt: 3D render of the green power distribution board
coverStyle: render
repo: https://github.com/lukeholiver/Power-PDB
repoLabel: KiCad files on GitHub
boards:
  - { label: Power board, model: /models/power-pdb.glb, poster: ../../assets/power-pdb.png, alt: Top view of the power distribution board }
  - { label: Test board, model: /models/pdb-test-board.glb, poster: ../../assets/pdb-test-board.png, alt: Top view of the voltage and temperature test board }
facts:
  - { value: '8', label: 'actuator channels, each with a 30 A fuse' }
  - { value: 60 A, label: 'design peak, for about 15 seconds' }
  - { value: '3', label: 'buck converters, one 12 V and two 5 V' }
  - { value: '12', label: signals the test board is designed to log }
---

## Overview

This board is the power hub for a robot built by the [Mechatronics and Robotics Society](/experience/) at UVA. A 14.8 V battery connects to two large lugs, and the board splits it into everything the robot needs:

- **Eight actuator channels** at battery voltage
- **12 V** for the LiDAR
- **Two 5 V USB ports** for the OAK-D cameras, plus a spare 5 V header
- **A fused battery feed** for a voltmeter

I designed the schematic and layout for both boards in KiCad. For the power board, I used an earlier design by Josalin Wang as a reference, and Patrick Hamilton helped with some of the buck converter calculations.

**Status:** both layouts are finished. The boards haven't been ordered or tested yet, so the currents and losses below are design figures.

## Schematic

Each block of the circuit has its own box: battery input, fuses, the three buck converters, and the output terminals.

[![Power board schematic with separate blocks for the battery input, fuses, buck converters and outputs](../../assets/power-pdb-schematic.png)](/schematics/power-pdb.pdf)

[Open the full schematic (PDF)](/schematics/power-pdb.pdf)

Every output has its own fuse, so one fault shouldn't take down the rest of the robot. An LED after each actuator fuse and at each converter's output shows what's working at a glance.

## Layout

The actuator side carries the most current, so it uses wide copper areas instead of traces. With 2 oz copper pours, the battery side should lose about 2.2 W at the 60 A peak.

![Front copper layer, with large battery areas in the center and the three converters on the left](../../assets/power-pdb-layout-front.png)

The gap in the back copper is deliberate. Actuator current returns through one side and the cameras and LiDAR through the other. The two grounds meet at a single point, which keeps actuator current out of the sensors' ground.

![Back copper layer, split into an actuator return area and a signal ground area](../../assets/power-pdb-layout-back.png)

## Test board

To find out how the power board behaves under load, I designed a second board to log six voltages and six temperatures. An ESP32-S3 will record the readings and share them over Wi-Fi.

[![Test board schematic with the ESP32-S3, three analog-to-digital converters, and the voltage and temperature inputs](../../assets/pdb-test-schematic.png)](/schematics/pdb-test.pdf)

[Open the full schematic (PDF)](/schematics/pdb-test.pdf)

- **Voltages** come from the power board's test points. A divider scales 16.8 V down to about 2 V for three 16-bit analog-to-digital converters (ADS1115).
- **Temperatures** come from thermistors placed on the likely hot spots, such as the lugs, a fuse holder and a buck converter.
- **A 10 kΩ resistor in each sense wire** limits a pinched wire to about 2 mA instead of shorting the battery.
- **A diode on the 5 V input** stops a laptop on the USB port from feeding power back into the power board.

![Front copper layer of the test board](../../assets/pdb-test-layout-front.png)

![Back copper layer of the test board, almost entirely ground](../../assets/pdb-test-layout-back.png)

## What's next

- Order and assemble both boards.
- Power up from a current-limited supply before connecting a battery.
- Measure voltage drop and temperature under load, then compare them with the calculated figures.

<small>WAGO terminal 3D model by WAGO and CADENAS, licensed under [CC BY-ND 4.0](https://creativecommons.org/licenses/by-nd/4.0/).</small>

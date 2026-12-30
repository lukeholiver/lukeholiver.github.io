---
title: Gate-level CPU
summary: An 8-bit CPU built from logic gates in Digital, then converted to Verilog and run on a Basys 3 FPGA.
tools: [Digital, Verilog, Icarus Verilog]
order: 4
cover: ../../assets/gate-level-datapath.png
coverAlt: Schematic of the CPU datapath with its registers and ALU
coverStyle: schematic
repo: https://github.com/lukeholiver/Gate-Level-CPU
facts:
  - { value: '8', label: instructions }
  - { value: 5–8, label: clock cycles per instruction }
  - { value: '32', label: 'addresses, with the last one for the display' }
  - { value: 40 Hz, label: 'clock, slow enough to watch' }
---

## Overview

This CPU started as a class project. The course provided the instruction set and a basic plan of how the main blocks connect, and I built all of it from gates in Digital, a logic simulator. The adder is a chain of full adders, and each register is a row of flip-flops.

I then took it further on my own, converting it to Verilog and running it on a Basys 3 FPGA board. The conversion turned up problems that the simulator had hidden.

## Architecture

![Top level of the CPU: instruction sequencer, opcode decoder, control logic and datapath](../../assets/gate-level-cpu.png)

A sequencer steps through up to eight states per instruction: four to fetch it and move to the next address, then one to four to carry it out. The opcode and the current state together decide which registers load and which one drives the data bus.

Each instruction is one byte, with 3 bits of opcode and a 5-bit address:

| Opcode | Instruction | What it does | Cycles |
|---|---|---|---|
| `000` | Load | Copy memory into the data register | 6 |
| `001` | Store | Copy the data register into memory | 6 |
| `010` | Add | Add memory to the data register | 8 |
| `011` | Subtract | Subtract memory from the data register | 8 |
| `100` | Increment | Add one to a memory location | 8 |
| `101` | Decrement | Subtract one from a memory location | 8 |
| `110` | Branch | Jump to an address | 5 |
| `111` | Branch if zero | Jump if the last result was zero | 5 |

The 5-bit address reaches 32 locations, shared by code and data. The last one, address 31, is the output: storing to it sends the value to the 7-segment display.

## From gates to Verilog

**The shared bus.** In the original, every register connected to one bus through tri-state buffers, and only one was meant to drive it at a time. In Verilog, that became several drivers on the same wires, which conflicted.

![Original datapath, with tri-state buffers connecting each register to the shared bus](../../assets/gate-level-datapath-original.png)

I replaced the buffers with a multiplexer made of AND and OR gates, and split the bus into separate input and output paths.

![New datapath, with AND gates feeding an OR gate instead of tri-state buffers](../../assets/gate-level-datapath-new.png)

**Other changes:**

- **Flip-flops** built from gates became a Verilog module, so every register starts at zero.
- **Reset** became a real input to the sequencer and every register.
- **Memory writes** use a write-enable signal on the clock edge, instead of a write pulse made by combining a signal with the clock.

## Running on an FPGA

The CPU only has an address bus, a data bus and a few control signals. To run it on the Basys 3, I wrote a top-level design that adds everything around it:

- **Memory:** 32 bytes, loaded with a program when the FPGA is configured
- **Output register:** catches anything the CPU stores to address 31
- **Display driver:** shows that value in hex on the right two digits of the 7-segment display
- **Clock generator:** slows the board's 100 MHz clock down to 40 Hz, or steps it by hand

### Controls

| Control | What it does |
|---|---|
| Switch `SW0` down | Automatic mode: the CPU runs by itself at 40 Hz |
| Switch `SW0` up | Step mode: the CPU waits for the step button |
| Up button `BTNU` | In step mode, runs one clock cycle per press |
| Center button `BTNC` | Resets the CPU and clears the display |

Step mode makes it possible to follow an instruction one state at a time. Buttons bounce, which could turn one press into several clock cycles, so the design only accepts a press after the signal has been steady for 10 ms.

The reset signal is synchronized to the CPU's own clock. In step mode that clock only moves when I press the button, so resetting means holding `BTNC` and pressing `BTNU` three times.

I expected to need a rule that the mode could only change while reset was held, in case switching produced a clock pulse that was too short. It turned out not to be an issue.

### Demo program

The program is a timer that counts from 0 to 10 and back down, then repeats. At 40 Hz, each number stays on the display for about a second. There is no timer hardware behind that: the delay is just the time the instructions take, about 40 clock cycles per count.

## Verification

The CPU, clock generator and debouncer each have a testbench that runs in Icarus Verilog. The CPU's testbench runs a timer program that counts from 0 to 10 and back down, over and over, and resets it partway through to check that it starts again from zero.

I also validated the full design on the Basys 3.

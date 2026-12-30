---
title: 8-bit FPGA computer
summary: A complete computer built from scratch, with my own instruction set, assembler, C simulator and Verilog CPU, running on a Basys 3 FPGA.
tools: [Verilog, C, Python, Vivado]
order: 1
featured: true
cover: ../../assets/8-bit-computer.jpg
coverAlt: Basys 3 FPGA board with its red display showing a register value
repo: https://github.com/lukeholiver/8-Bit-Computer
video: 8-q2EBVmtao
facts:
  - { value: 100 MHz, label: clock on an Artix-7 FPGA }
  - { value: '591', label: 'LUTs, 2.84% of the chip' }
  - { value: '28', label: unique instructions }
  - { value: '12', label: Verilog testbenches }
---

## Overview

I designed and built every layer of this computer without tutorials or reference implementations, making the architecture and encoding decisions myself. A program starts as text in my assembly language and ends as a result on the board's 7-segment display:

1. The **assembler**, written in C, turns the program into machine code in two passes, resolving labels along the way.
2. The **simulator**, also in C, runs that machine code one instruction at a time, so I know the right answer before touching hardware.
3. The **loader**, a short Python script, sends the same bytes to the FPGA over UART.
4. The **CPU**, written in Verilog, runs the program. Switches choose which register to show on the display.

## Instruction set

Every instruction starts with a single byte: 4 bits of opcode and 2 bits for each of two registers. Some are followed by a second byte that holds a value or an address.

| Bits 7–4 | Bits 3–2 | Bits 1–0 |
|----------|----------|----------|
| opcode   | register A | register B |

Four bits only allow 16 opcodes. When an instruction needs just one register, I reuse the register B bits to choose between four variants. That made room for immediates, conditional jumps, a stack and function calls.

The machine has four general-purpose registers, a program counter, a stack pointer and 256 bytes of memory. This function raises `%r0` to the power of `%r1`:

```text
exponent:
je %r1, zero
push %r3
mov %r0, %r3
add $FF, %r1
loop:
jgt %r1, body
pop %r3
ret
body:
mul %r3, %r0
add $FF, %r1
jmp loop
zero:
mov $01, %r0
ret
```

Adding `$FF` subtracts one, because 8-bit arithmetic wraps around.

## CPU design

A seven-state, one-hot state machine controls the CPU. Each instruction visits only the states it needs, so a register move skips the memory and execute states.

![State diagram of the control unit: Fetch, Decode, Execute, Mem1, Mem2, Writeback and Halt](../../assets/fsm.png)

| Instruction group | States |
|---|---|
| Register arithmetic | Fetch, Decode, Execute, Writeback |
| Register moves | Fetch, Decode, Writeback |
| Loads, stores, push, pop, jump, return | Fetch, Decode, Mem1, Writeback |
| Add immediate, conditional jumps | Fetch, Decode, Mem1, Execute, Writeback |
| Two memory accesses, such as `call` | Fetch, Decode, Mem1, Mem2, Writeback |

## Loading programs

Programs arrive over UART at 9600 baud. The host always sends exactly 256 bytes, padded with zeros, so the protocol needs no length header or end marker. The CPU stays in reset until the last byte is written.

![Block diagram of the UART program loader](../../assets/uart-loader.png)

The incoming signal isn't synchronized to the 100 MHz clock, so it passes through a two-flop synchronizer first. The receiver then waits half a bit after the start bit, so that every later sample lands in the middle of a bit.

## Timing and memory

![Placed design on the FPGA with the critical path highlighted](../../assets/fpga-layout.png)

In Vivado, the design meets timing at 100 MHz with 0.007 ns of setup slack. The critical path appears to run from the program counter, through memory and the multiplier, into the register file. No instruction actually uses that path, since there is no multiply-immediate, but the timing analysis can't know that.

Memory is built from LUTs instead of block RAM. The CPU reads from four addresses asynchronously, while block RAM reads are synchronous and limited to two ports.

## Verification

- **Ten unit testbenches** cover the individual modules, from the ALU to the UART receiver.
- **A CPU testbench** runs every instruction, including edge cases such as wraparound and multiply overflow.
- **A top-level testbench** sends a real assembled program through the simulated UART pin and checks the final registers against the C simulator.
- **On the board**, I ran the exponent, division, binary search and population count programs. Every final register value matched the simulator.

## What I'd do next

- Pipeline the CPU to raise its throughput.
- Constrain or restructure the unused multiplier path to gain timing margin.
- Detect framing errors in the UART receiver.
- Add a formal verification harness.

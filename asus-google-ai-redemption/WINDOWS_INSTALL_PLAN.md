# Windows installation plan (safe path for MyASUS)

**Goal:** Run **MyASUS** on real Windows hardware for **one-time** Google AI Plus redemption.  
**Hard rules:** Do not format Ubuntu (`ext4` root). Do not alter EFI without explicit approval. No destructive commands without your confirmation.

**Current machine facts (see `SYSTEM_AUDIT.md`):**

- Ubuntu lives on **`nvme0n1p7`** — protected.
- **EFI** is small but has both **ubuntu** and **Microsoft** folders.
- **Three large NTFS partitions** + recovery-sized NTFS exist — likely prior Windows; may be bootable without new install.
- **No external USB disk** was connected during audit.
- **~14 GiB free** on Ubuntu `/` — poor fit for large local VMs.
- **Secure Boot: disabled** — simplifies external Windows and many installers.

---

## Decision tree (recommended order)

```
1. Try booting EXISTING Windows (firmware menu → Windows Boot Manager)
      ↓ if broken / unwanted
2. Windows on EXTERNAL SSD (preferred new install)
      ↓ if external boot not supported/working
3. Windows VM on Ubuntu (last resort — eligibility risk)
      ↓ only with your approval
4. Dual boot on INTERNAL free space (NOT recommended here — disk full & layout risky)
```

---

## Option 1 — Windows on external SSD (★ preferred for new install)

### Advantages

- **Zero changes** to Ubuntu partition `p7`.
- EFI on internal disk **may** only need one new boot entry pointing to external `\EFI\Microsoft\Boot\bootmgfw.efi` — still requires **your approval** before any `efibootmgr` change.
- Remove external drive after redemption → Ubuntu unchanged day-to-day.

### Limitations

- Laptop must boot **USB/external NVMe** (ASUS TUF usually can; verify in BIOS boot override).
- External SSD **≥128 GiB** recommended (256+ GiB comfortable).
- USB-C enclosure speed/compat matters; use **UEFI/GPT** install.
- Windows license: you supply (you said no auto-purchase); use existing digital license tied to machine **if** Microsoft account previously activated this chassis.

### High-level steps (approval required each disk/firmware step)

1. Buy USB-C/NVMe enclosure + SSD (not executed by agent).
2. Download **Windows 11/10** ISO from Microsoft; create installer USB **on Ubuntu** with `wimlib`/`ventoy`/Rufus from another machine — **writes only to external installer USB**, not internal disk.
3. **Disconnect** other external disks; label internal partitions mentally (Ubuntu = ext4).
4. Boot installer USB → **Custom install** → select **only external SSD** → install to external.
5. First boot from external Windows; install MyASUS; redeem; update Windows.
6. Optional: remove external boot entry later (approved change only).

### EFI caution

- Prefer installer option “Use entire disk” on **external** device only.
- If installer insists on writing boot files to internal EFI, stop and re-read device list — **never** format internal partitions.

---

## Option 2 — Boot existing internal Windows (investigate first)

### Advantages

- **No install** if Windows on `p3`/`p5`/`p6` still boots.
- `efibootmgr` already lists **Windows Boot Manager**.
- Fastest path to MyASUS if OS is healthy.

### Limitations

- NTFS partitions are **very full** (95–96%) — Windows may fail updates or MyASUS install if C: is wrong volume.
- You reported “no Windows installation” — may be stale/broken; boot may fail.
- Accidental boot repair could touch EFI — use firmware **one-time boot** only, not `bootrec` without plan.

### Safe investigation (manual, read-only-ish)

1. Reboot → **F2** or **Esc** (ASUS) → Boot Menu.
2. Select **Windows Boot Manager** once.
3. If Windows loads: check activation, disk space, install MyASUS → redeem → return to Ubuntu default boot in BIOS.

**Do not** run “Reset this PC” or disk cleanup on wrong volume until you identify which NTFS is Windows system drive.

---

## Option 3 — Windows VM (KVM/QEMU + virt-manager)

### Advantages

- No partition changes if VM disk is a file on Ubuntu home (but **14 GiB free** is tight for Windows + updates).
- Snapshot before MyASUS steps.

### Limitations / eligibility risk

- MyASUS may rely on **hardware/serial binding**, WMI chassis info, and Store apps — VMs often show **generic** serials or fail device verification.
- ASUS Terms expect redemption via MyASUS on the **eligible device**; VM is **not documented** as supported.
- **Only use** if external boot and internal Windows both fail — treat as experimental.

### If you still try (after approval)

- Enable KVM; pass through is **not** required for basic test; OEM serial still won't match VM.
- Expect **possible failure** at S/N verification — have Option 1 ready.

---

## Option 4 — Dual boot on internal disk (deprioritized)

### Why not recommended here

- Ubuntu root already **84% full**; NTFS volumes **95%+ full**.
- Shrinking NTFS or Ubuntu to add Windows risks **data loss** without full backup.
- **512 GiB** disk already has **4 Windows-related partitions + Ubuntu** — layout is complex.
- EFI space limited; hidden GRUB (`TIMEOUT=0`) makes recovery harder if boot order breaks.

### If ever considered (only with explicit written plan)

- Full disk image backup first.
- Document exact shrink targets; never touch `p7` without resize plan approved.
- Re-enable GRUB timeout temporarily for recovery.
- **Not proposed** for your current audit.

---

## MyASUS on Windows — post-install checklist

- [ ] Windows activated (or acceptable trial for Store).
- [ ] Microsoft Store opens; MyASUS installs.
- [ ] ASUS account login.
- [ ] Region/language UAE-aligned.
- [ ] Network stable.

---

## Operations that always need your explicit “yes”

| Operation | Risk |
|-----------|------|
| `mkfs`, `parted`, `gdisk`, shrink, delete partition | Data loss |
| Writing Windows to internal NVMe | Overwrite NTFS/Ubuntu |
| `efibootmgr --create` / `--delete` | Boot break |
| `grub-install`, edit `/etc/default/grub` | Boot break |
| BIOS Secure Boot / RAID mode changes | Boot break |
| `dd` to `/dev/nvme*` | Catastrophic |

---

## Recommended approval request (from you)

Reply with which path you authorize:

- **A)** Try **one-time firmware boot** to existing Windows Boot Manager (no disk changes).  
- **B)** Proceed with **external SSD Windows** install plan (you will buy hardware).  
- **C)** Research only / wait.

**No installation steps will be run until you choose.**

---

*Prepared from read-only system audit; aligns with your safety constraints.*
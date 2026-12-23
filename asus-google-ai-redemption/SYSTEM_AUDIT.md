# System audit — ASUS TUF F15 (Ubuntu 24.04)

**Generated:** 2026-12-22  
**Purpose:** Read-only inspection for ASUS × Google AI redemption planning.  
**Privacy:** Serial numbers, disk UUIDs, Windows BCD identifiers, and machine/boot IDs are **not** stored in this report.

---

## Summary

| Item | Finding |
|------|---------|
| Vendor / family | ASUSTeK — **ASUS TUF Gaming F15** (matches your stated model line) |
| Active OS | **Ubuntu 24.04.2 LTS** (kernel 7.0.0-44-generic) |
| CPU | **Intel Core i5-11400H** (6 cores / 12 threads @ 2.70GHz base) |
| RAM | **16 GiB** total (~5.1 GiB available at inspection time) |
| Secure Boot | **Disabled** |
| Boot firmware | **UEFI** |
| Current boot entry | **Ubuntu** (`BootCurrent` = Ubuntu shim) |
| Internal disk | **512 GB NVMe** (Samsung MZVLQ512HBLU class) |
| External USB/SATA disk | **None detected** at inspection (only internal NVMe) |

**Important correction vs. earlier assumption:** The machine **does** have **Microsoft Windows bootloader files** on the EFI partition and **multiple NTFS partitions** on the internal drive. You may be running Ubuntu-only day-to-day, but this is **not** a “Linux-only disk layout.” Do **not** reformat or repartition without a written plan.

---

## CPU and memory

```
Architecture:  x86_64
Model:         11th Gen Intel Core i5-11400H
Logical CPUs:  12
RAM:           15 GiB total
Swap:          4 GiB
```

**Note:** FX506HF variants use 10th/11th-gen Intel in this family; your **i5-11400H** is consistent with TUF F15 hardware. Final promotion eligibility is determined by **exact model suffix** (`FX506HF`) and **serial** in MyASUS, not CPU alone.

---

## Disk layout (internal NVMe)

| Partition | Size | FS | Mount / role (observed) |
|-----------|------|-----|-------------------------|
| p1 | 200 MiB | FAT32 (vfat) | `/boot/efi` — **EFI System Partition** |
| p2 | 16 MiB | — | Microsoft reserved (typical) |
| p3 | ~146 GiB | NTFS | Mounted (Windows-related data volume) |
| p4 | ~693 MiB | NTFS | Recovery-class size (unmounted) |
| p5 | ~147 GiB | NTFS | Mounted (high utilization ~96%) |
| p6 | ~98 GiB | NTFS | Mounted (high utilization ~95%) |
| p7 | ~86 GiB | **ext4** | **`/` — Ubuntu root (DO NOT MODIFY)** |

**Ubuntu root (`p7`):** ~85 GiB total, **~67 GiB used**, **~14 GiB free** (~84% full).  
**EFI (`p1`):** ~196 MiB total, **~159 MiB free**.

### EFI directory layout (names only)

```
/boot/efi/EFI/
  BOOT/
  Microsoft/    ← Windows Boot Manager assets present
  ubuntu/       ← Ubuntu shim/GRUB
```

`efibootmgr` (read-only) reported boot entries including **Windows Boot Manager** and **Ubuntu**; **Ubuntu is the default boot order entry in use**.

---

## Bootloader (GRUB)

- **GRUB** installed under `/boot/grub`
- `/etc/default/grub`: `GRUB_TIMEOUT=0`, `GRUB_TIMEOUT_STYLE=hidden` — multi-boot menu is **hidden** by default
- Changing Windows or EFI entries can affect boot; any change requires **your explicit approval**

---

## Promotion / redemption environment notes

- **MyASUS** is a **Windows desktop app** (Microsoft Store). It is **not** available as a native Linux app for coupon redemption.
- Redemption requires **serial number (S/N)** and **check number** in MyASUS — keep these private; find them on the label or via ASUS docs, not in this file.

---

## Constraints for any future install work

1. **Never** format `nvme0n1p7` (Ubuntu `/`).
2. **Never** shrink/move EFI (`p1`) without a documented plan and your approval.
3. Treat **p3–p6** as potentially recoverable Windows data — investigate before reuse.
4. **No external drive** was attached during audit — for external-Windows install you will need a **USB enclosure + SSD** (recommended ≥256 GiB).

---

## Recommended next step (no changes yet)

1. Approve strategy in `WINDOWS_INSTALL_PLAN.md`.
2. Optionally **inspect whether an existing Windows install on NTFS boots** via firmware boot menu (one-time manual test) before installing fresh Windows anywhere.

---

*This audit used read-only commands only. No disks, partitions, or firmware were modified.*
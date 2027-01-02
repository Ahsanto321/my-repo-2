import gsap from 'gsap';
import type * as THREE from 'three';
import type { ParkingRig, VehicleRig } from './types';

function createWheelDriver(vehicle: VehicleRig, axis: 'x' | 'z') {
  let prevPos = vehicle.group.position[axis];
  const scale = vehicle.group.scale.x || 1;
  return () => {
    const currPos = vehicle.group.position[axis];
    const delta = currPos - prevPos;
    prevPos = currPos;
    if (Math.abs(delta) < 0.0001) return;
    // Rotate wheels smoothly matching travel distance (direction tuned for +X / +Z facing)
    const sign = axis === 'x' ? -1 : 1;
    vehicle.wheels.forEach(({ mesh, radius }) => {
      mesh.rotation.z += (sign * delta) / (radius * scale);
    });
  };
}

function resetWheelDriver(vehicle: VehicleRig) {
  vehicle.wheels.forEach(({ mesh }) => {
    mesh.rotation.z = 0;
  });
}

/**
 * Builds a deterministic, scrub-safe looping GSAP timeline for the given parking rig.
 * Progress strictly maps 0..1 across real geometric motion, wheel rotation, hydraulics, and indicators.
 */
export function buildRigTimeline(
  rig: ParkingRig,
  onProgress?: (progress: number) => void
): gsap.core.Timeline {
  const tl = gsap.timeline({
    repeat: -1,
    repeatDelay: 0.45,
    onUpdate: () => {
      onProgress?.(tl.progress());
    },
  });

  if (rig.kind === 'stackpark') {
    const syncHydraulics = () => {
      const topY = rig.upperDeck.position.y + 0.06;
      rig.hydraulics.forEach((h) => h.setTopY(topY));
    };
    const driveLowerWheels = createWheelDriver(rig.lowerCar, 'x');
    const driveUpperWheels = createWheelDriver(rig.upperCar, 'x');

    // Initial stowed state
    rig.upperDeck.position.y = 2.15;
    rig.lowerCar.group.position.x = 0;
    rig.upperCar.group.position.set(0, 0.14, 0);
    syncHydraulics();
    resetWheelDriver(rig.lowerCar);
    resetWheelDriver(rig.upperCar);

    // 1. Stowed pause (0 -> 1.4s)
    tl.to({}, { duration: 1.4 });

    // 2. Lower vehicle rolls WELL clear onto staging apron (+X = 7.6) so bumpers never overlap
    tl.to(rig.lowerCar.group.position, {
      x: 7.6,
      duration: 1.8,
      ease: 'power2.inOut',
      onUpdate: driveLowerWheels,
    });

    // 3. Upper deck descends via telescoping hydraulics (3.2 -> 5.0s)
    tl.to(rig.upperDeck.position, {
      y: 0.24,
      duration: 1.8,
      ease: 'power2.inOut',
      onUpdate: syncHydraulics,
    });

    // 4. Upper vehicle drives out just clear of frame (x = 3.2, >4.4m behind lowerCar — zero overlap!)
    tl.to(rig.upperCar.group.position, {
      x: 3.2,
      y: -0.04,
      duration: 0.95,
      ease: 'power2.inOut',
      onUpdate: driveUpperWheels,
    })
      .to({}, { duration: 0.35 })
      .to(rig.upperCar.group.position, {
        x: 0,
        y: 0.14,
        duration: 0.95,
        ease: 'power2.inOut',
        onUpdate: driveUpperWheels,
      });

    // 5. Upper deck ascends back up
    tl.to(rig.upperDeck.position, {
      y: 2.15,
      duration: 1.6,
      ease: 'power2.inOut',
      onUpdate: syncHydraulics,
    });

    // 6. Lower vehicle returns under elevated deck
    tl.to(rig.lowerCar.group.position, {
      x: 0,
      duration: 1.8,
      ease: 'power2.inOut',
      onUpdate: driveLowerWheels,
    });

    return tl;
  }

  if (rig.kind === 'gridpark') {
    const railMat = rig.railHighlight.material as THREE.MeshBasicMaterial;
    const driveUpperWheels = createWheelDriver(rig.upperCenterCar, 'z');

    rig.lowerShuttleDeck.position.x = 0;
    rig.upperCenterDeck.position.y = 2.24;
    rig.upperCenterCar.group.position.z = 0;
    railMat.opacity = 0;
    resetWheelDriver(rig.upperCenterCar);

    // 1. Matrix balanced pause
    tl.to({}, { duration: 1.2 });

    // 2. Illuminate rails & slide lower shuttle left (0 -> -3.0)
    tl.to(railMat, { opacity: 0.34, duration: 0.35, ease: 'power1.out' })
      .to(rig.lowerShuttleDeck.position, {
        x: -3.0,
        duration: 1.85,
        ease: 'power2.inOut',
      })
      .to(railMat, { opacity: 0.08, duration: 0.3 });

    // 3. Drop upper center deck to ground bay (2.24 -> 0.28)
    tl.to(rig.upperCenterDeck.position, {
      y: 0.28,
      duration: 1.75,
      ease: 'power2.inOut',
    });

    // 4. Upper vehicle exits forward (+Z) and returns
    tl.to(rig.upperCenterCar.group.position, {
      z: 3.4,
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: driveUpperWheels,
    })
      .to({}, { duration: 0.35 })
      .to(rig.upperCenterCar.group.position, {
        z: 0,
        duration: 1.0,
        ease: 'power2.inOut',
        onUpdate: driveUpperWheels,
      });

    // 5. Elevate upper center deck back to level two
    tl.to(rig.upperCenterDeck.position, {
      y: 2.24,
      duration: 1.65,
      ease: 'power2.inOut',
    });

    // 6. Slide lower shuttle back to center (x = -3.0 -> 0)
    tl.to(railMat, { opacity: 0.34, duration: 0.25 })
      .to(rig.lowerShuttleDeck.position, {
        x: 0,
        duration: 1.8,
        ease: 'power2.inOut',
      })
      .to(railMat, { opacity: 0, duration: 0.35 });

    return tl;
  }

  // ParkingTower
  const slotMat = rig.level3SlotHighlight.material as THREE.MeshBasicMaterial;
  const indicatorMat = rig.cabIndicator.material as THREE.MeshStandardMaterial;
  const driveIncoming = createWheelDriver(rig.incomingCar, 'x');

  const baseY = 0.26;
  const targetLevelY = 4.5;
  const carDeckOffset = 0.14;

  rig.liftCab.position.y = baseY;
  rig.transferTray.position.x = 0;
  rig.incomingCar.group.position.set(-6.0, baseY + carDeckOffset, 0);
  slotMat.opacity = 0;
  indicatorMat.emissiveIntensity = 0.2;
  resetWheelDriver(rig.incomingCar);

  // 1. Incoming vehicle rolls from approach apron into center hoist cab
  tl.to(rig.incomingCar.group.position, {
    x: 0,
    duration: 2.1,
    ease: 'power2.inOut',
    onUpdate: driveIncoming,
  });

  // 2. Illuminate cab indicator & lift BOTH cab and incomingCar cleanly to Level 3 (y = 4.5)
  tl.to(indicatorMat, { emissiveIntensity: 1.4, duration: 0.25 })
    .to(slotMat, { opacity: 0.34, duration: 0.4 }, '<')
    .to(rig.liftCab.position, {
      y: targetLevelY,
      duration: 2.1,
      ease: 'power2.inOut',
    })
    .to(
      rig.incomingCar.group.position,
      {
        y: targetLevelY + carDeckOffset,
        duration: 2.1,
        ease: 'power2.inOut',
      },
      '<'
    );

  // 3. Transfer tray + vehicle glide horizontally RIGHT (+3.44) into Level 3 rack slot
  tl.to([rig.transferTray.position, rig.incomingCar.group.position], {
    x: 3.44,
    duration: 1.65,
    ease: 'power2.inOut',
  })
    .to(slotMat, { opacity: 0.12, duration: 0.25 })
    .to({}, { duration: 0.45 });

  // 4. Empty transfer tray retracts, EMPTY cab descends cleanly (parked car STAYS on Level 3!)
  tl.to(rig.transferTray.position, {
    x: 0,
    duration: 1.15,
    ease: 'power2.inOut',
  })
    .to(indicatorMat, { emissiveIntensity: 0.35, duration: 0.25 }, '<')
    .to(rig.liftCab.position, {
      y: baseY,
      duration: 1.5,
      ease: 'power2.inOut',
    })
    .to({}, { duration: 0.55 });

  // 5. Retrieve: EMPTY lift ascends to Level 3, tray fetches parked car back, BOTH descend together
  tl.to(indicatorMat, { emissiveIntensity: 1.4, duration: 0.2 })
    .to(slotMat, { opacity: 0.3, duration: 0.3 }, '<')
    .to(rig.liftCab.position, {
      y: targetLevelY,
      duration: 1.35,
      ease: 'power2.inOut',
    })
    .to(rig.transferTray.position, {
      x: 3.44,
      duration: 0.9,
      ease: 'power2.inOut',
    })
    .to([rig.transferTray.position, rig.incomingCar.group.position], {
      x: 0,
      duration: 1.3,
      ease: 'power2.inOut',
    })
    .to(slotMat, { opacity: 0, duration: 0.25 }, '<')
    .to(rig.liftCab.position, {
      y: baseY,
      duration: 1.55,
      ease: 'power2.inOut',
    })
    .to(
      rig.incomingCar.group.position,
      {
        y: baseY + carDeckOffset,
        duration: 1.55,
        ease: 'power2.inOut',
      },
      '<'
    )
    .to(indicatorMat, { emissiveIntensity: 0.2, duration: 0.25 }, '<');

  // 6. Vehicle rolls back out onto entry apron for seamless loop
  tl.to(rig.incomingCar.group.position, {
    x: -6.0,
    duration: 1.85,
    ease: 'power2.inOut',
    onUpdate: driveIncoming,
  });

  return tl;
}

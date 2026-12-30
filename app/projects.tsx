import type { Project } from "./components/ProjectCard";

export const projects: Project[] = [
  {
    rev: "REV A",
    video: "Cycloidal.mp4",
    title: "Prototype Cycloidal Gearbox",
    summary:
      "A 15:1 speed reduction cycloidal gearbox for a robotic arm project, designed with equation-driven curves in SolidWorks and iterated through 3D-printed press-fit prototypes.",
    tags: ["SolidWorks", "Equation-Driven Design", "3D Printing", "Tolerancing"],
    media: [
      { src: "img/gearbox/final.jpg", caption: "The final prototype, with a lid closing everything up." },
      {
        src: "Cycloidal.mp4",
        video: true,
        caption: "SolidWorks Motion Analysis with real physics turned on: the eccentric input swings the cycloid discs around the 16 rolling pins, and the output turns 15 times slower.",
      },
      { src: "img/gearbox/turning-by-hand.mp4", video: true, caption: "The open prototype turning by hand: the cycloid discs roll around the ring of pins." },
      { src: "img/gearbox/pins-and-disc.mp4", video: true, caption: "Another look at the discs rolling around the pins as the input turns." },
      { src: "img/gearbox/cycloid-disc-fit.jpg", caption: "Tolerance check: a cycloid disc with its 6802 bearing pressed in. This fit passed." },
      { src: "img/gearbox/output-pins-fit.jpg", caption: "Tolerance check: the output disc and its six pins, marked to come down 0.1 mm on the next print." },
      { src: "img/gearbox/output-disc-fit.jpg", caption: "Tolerance check: an earlier output disc with its bearing pressed in, marked for another iteration." },
      { src: "img/gearbox/input-shaft-fit.jpg", caption: "Tolerance check: an input shaft section, marked for another iteration." },
    ],
    model: {
      file: "gearbox.glb",
      upZ: true,
      // bottom to top along the shaft
      explode: {
        spread: 0.5,
        layers: [
          ["CycloidHousing", "HousingRollers"], // the internals lift out of the pinned housing
          ["6807 Bearing 1"],
          ["OutputDisk1"],
          ["InputS4", "6802 Bearing 1"],
          ["InputS3"],
          ["CycloidDisk1-2", "6802 Bearing 2"],
          ["InputS2"],
          ["CycloidDisk1-4", "6802 Bearing 3"],
          ["InputS1", "6802 Bearing 4"],
          ["OutputDisk2"],
          ["6807 Bearing 2"],
        ],
      },
      parts: [
        {
          match: ["CycloidDisk"],
          title: "Cycloid discs ×2",
          body: "15 lobes each, drawn with an equation driven curve from a 45 mm rotor radius and 1.5 mm eccentricity. The two discs run 180° out of phase so their wobble cancels out.",
          around: -20,
        },
        {
          match: ["HousingRollers"],
          title: "Rolling pins ×16",
          body: "6.5 mm radius pins. One more pin than the disc has lobes: every turn of the input walks the disc back one lobe, which gives the 15:1 reduction.",
          around: 40,
        },
        {
          match: ["CycloidHousing"],
          title: "Housing",
          body: "Holds the ring of rolling pins. Like every part here, it links back to one global variables list, so changing a value there updates every part that uses it.",
          around: 75,
        },
        {
          match: ["InputS"],
          title: "Eccentric input shaft",
          body: "Driven by the NEMA 17 stepper (45 N·cm). Its offset sections, 1.5 mm off centre, swing each cycloid disc around the ring of pins.",
        },
        {
          match: ["6802 Bearing"],
          title: "6802-2RS bearings",
          body: "15 × 24 mm bearings, press fit into the cycloid discs and around the input shaft. Getting these press fits right took several rounds of printing and tolerance checks.",
          around: 15,
        },
        {
          match: ["OutputDisk"],
          title: "Output",
          body: "Six 13 mm pins on the output disc ride in the holes of both cycloid discs and turn the wobble into slow, smooth rotation.",
          around: -55,
        },
        {
          match: ["6807 Bearing"],
          title: "6807-2RS output bearings",
          body: "35 × 47 × 7 mm bearings at each end that carry the output and the arm's load: 2.5 kg at 20 cm from the axis.",
          around: -85,
        },
      ],
    },
    details: [
      {
        heading: "Purpose",
        body: "I researched and designed a 15:1 speed reduction cycloidal gearbox for a robotic arm project. It was specifically designed to handle loads of 2.5 kg at a distance of 20 cm from the fixed axis, about 4.9 N·m at the joint, using a NEMA 17 stepper motor with a base torque of 45 N·cm (6.75 N·m after the 15:1 reduction, before losses).",
      },
      {
        heading: "Design",
        body: (
          <>
            The cycloid disc profile comes from the parametric equations in{" "}
            <a href="https://blogs.solidworks.com/teacher/2014/07/building-a-cycloidal-drive-with-solidworks.html" target="_blank" rel="noopener">
              Building a Cycloidal Drive with SOLIDWORKS
            </a>
            , and I used{" "}
            <a href="https://howtomechatronics.com/how-it-works/what-is-cycloidal-driver-designing-3d-printing-and-testing/" target="_blank" rel="noopener">
              How To Mechatronics&apos; cycloidal drive design video
            </a>{" "}
            to understand how the whole drive goes together. That design used a lot of bearings, so I kept mine minimal. I used global
            variables and equation driven curves in SolidWorks so the rolling pin diameter, cycloid disc parameters, bearing diameters and
            tolerance can all be changed from one place. One common list (rotor radius 45 mm, eccentricity 1.5 mm, 16 rollers of 6.5 mm
            radius, 15 × 24 mm bearings, six 13 mm output pins, and loose, normal and tight tolerances of 0.6, 0.3 and 0.2 mm) was imported
            into the parts across the assembly and linked back to it, so changing one value updates every part that uses it. The video above is a SolidWorks Motion Analysis study of the assembly with real physics turned on, showing the discs rolling
            around the pins.
          </>
        ),
      },
      {
        heading: "Building it in real life",
        body: "Every one of those parameters was iterated with 3D printing until the bearings I ordered from Amazon press fit into the prints. Each round was a tolerance check: test the fit, adjust the global variables, and print again, until the result was a well toleranced, minimalistic, and backlash free gearbox. The final prototype closes everything up under a lid.",
      },
    ],
  },
  {
    rev: "REV B",
    video: "Door.mp4",
    title: "Door Hinge - University of Calgary Solar Car Team",
    summary: "A pop-out and up door opening design complimenting the aeroshell of the 6th gen solar car Schulich Helios.",
    tags: ["GD&T", "ANSYS FEA", "SolidWorks", "Collaboration"],
    details: [
      {
        heading: "Purpose",
        body: "This was the first mechanical design project I took upon myselft to complete. The purpose of this type of door hinge relies behind the complicated shape of the side skirts on our car - see more details in the breakdown below.",
      },
      {
        heading: "Design",
        body: "The hinge was loaded in the worst case scenario, where the expected force of 20 lbf for the door was applied at the furthest point from the hinge. The beauty of this design is its repeatability, and attention to deformation under the load of the door- see the full write-up for more details.",
      },
      {
        heading: "Building it in real life",
        body: "A combination of off the shelf parts, waterjet, and recycling previous parts was used for this design process to make these hinges work- see the deep dive below to see exactly how.",
      },
      {
        heading: "What I learned",
        body: "This was my first project in solar car, and there were many things I did not account for during this design process. A lack of design reviews prohibited an efficient design from being made, as collaboration increases creavity and innovation of every design. Some issues for this design include mounting arms from the door to the hinge, and a loose, almost wobbly hinge. I am working on fixing this currently and an increased importance in design reviews will surely help me achieve a better design.",
      },
    ],
    deepDive: "door-hinge-deep-dive",
    logo: "img/solar-car-logo.png", // University of Calgary Solar Car Team
    model: {
      file: "hinge.glb",
      focus: ["SBR16UU", "New Door Hinge", "Rail", "ShaftSupport", "Mounting Arm"],
      ghost: ["CarBody"],
      hinge: true,
      parts: [
        {
          match: ["Door"],
          title: "Door",
          body: "About 9.07 kg (20 lbf), estimated from the density of the already-built front hood. Helios's door shape rules out a horizontal hinge, so it slides out, then lifts 30°, rising about 35 in.",
        },
        {
          match: ["SBR16UU"],
          title: "Linear bearing",
          body: "Slides along the supported rail so the door clears its frame before it lifts. The sliders' documented dynamic load rating of 372 N is well above the 90 N door load.",
        },
        {
          match: ["Rail"],
          title: "Supported rail",
          body: "Off-the-shelf rail, sourced from Amazon to keep costs down, then cut to length on the makerspace's metal bandsaw.",
        },
        {
          match: ["New Door Hinge"],
          title: "Hinge plate",
          body: "6061-T6 aluminium. In FEA with 90 N at the tip: 83.2 MPa peak stress against 241 MPa yield, a safety factor of 3.0, and 0.86 mm deflection with the centre support beam.",
        },
        {
          match: ["ShaftSupport"],
          title: "Shaft supports",
          body: "The door's weight moved from two pins onto a shaft, carried by pillow-block supports chosen to match the slider block's hole pattern.",
        },
        {
          match: ["Mounting Arm"],
          title: "Mounting arms",
          body: "Lengthened to stop the door colliding with the car (Issue 01). The longer arm amplified a wobble from the mount spacing (Issue 02), which I'm still fixing.",
        },
      ],
    },
  },
  {
    rev: "REV C",
    video: "delivery-robot-thumb.mp4",
    title: "Sensor-Feedback Delivery Robot",
    summary:
      "An autonomous delivery robot that navigates an obstacle course, picks up a 3D-printed payload, and drops it at a delivery zone — repeating as many loops as possible in a 10-minute window.",
    tags: ["Onshape", "Embedded", "3D Printing"],
    details: [
      {
        heading: "Purpose",
        body: "The challenge was to build a robot that could run a course of obstacles, pick up a 3D-printed payload, and deliver it to a marked delivery area — then repeat that cycle as many times as possible inside a 10-minute window. Speed, reliability, and repeatability mattered as much as getting the pickup and drop-off right.",
      },
      {
        heading: "Design",
        body: "Navigation relied on two HC-SR04 ultrasonic sensors for wall following through the course, paired with an IR emitter/receiver setup for line following. I did the overall CAD model for the robot, including the full assembly of every component I could source online — chassis, sensor mounts, payload gripper, and drivetrain — so everything fit and moved together before it was ever built.",
      },
      {
        heading: "Building it in real life",
        body: "Getting the motors to work together reliably took a lot of iteration — see the full write-up for the specific issues we ran into and how we solved each one.",
      },
      {
        heading: "What I learned",
        body: "Balancing two different sensor feedback loops (wall-following distance control and line-following steering) taught me a lot about tuning control logic for competing priorities, and about how much fabrication tolerance matters when a robot has to repeat the same run over and over under a time limit.",
      },
    ],
    deepDive: "delivery-robot-deep-dive",
    model: {
      file: "robot.glb",
      upZ: true,
      // the fork between the servos and the payload box on it (names as three.js numbers the repeated "Part 1")
      testDrive: { lift: ["occurrence_of_Part_1_1", "occurrence_of_Part_1_6"], payload: "occurrence_of_Part_1_6", servos: "MIUZEI_MS18", wheels: "4WD buggy wheel v5" },
      parts: [
        {
          match: ["Part_1"],
          title: "T-shaped chassis",
          body: "Chosen to fit all the actuators and sensors: open sides and front for sensors, an open rear for the lift, and an open top for wiring.",
        },
        {
          match: ["MIUZEI_MS18"],
          title: "Lift servos",
          body: "The first stepper motor couldn't lift the payload (Issue 01), so two calibrated servos now lift it in sync, carrying it with ease on the 9 V battery.",
        },
        {
          match: ["RaspBerryPi_Pico", "RPI_RP2040"],
          title: "Controller",
          body: "Runs both feedback loops: wall following with two HC-SR04 ultrasonic sensors and line following with an IR emitter/receiver.",
        },
        {
          match: ["Motor_Gear_Box", "4WD buggy wheel"],
          title: "Drivetrain",
          body: "Two driven wheels up front, ahead of the lift. Getting the motors to work together reliably took a lot of iteration; the full write-up covers each issue and fix.",
        },
        {
          match: ["Ball caster"],
          title: "Ball caster",
          body: "A free-rolling ball under the nose, held in a cylinder through the plate, so the two driven wheels do all the steering.",
        },
        {
          match: ["HalfBreadboard"],
          title: "Breadboards",
          body: "Wiring for the sensors and servos. A falling battery voltage made runs inconsistent (Issue 02); a fresh battery and on-site calibration fixed it.",
        },
      ],
    },
  },
  {
    rev: "REV D",
    hologram: false,
    video: "LinkedInVid.mp4",
    title: "Aston Martin One-77 — Full Surface Model",
    summary: "A from-scratch SolidWorks rebuild of the Aston Martin One-77, complete with a custom steering system that actually turns the wheels.",
    tags: ["SolidWorks", "Surface Modelling", "Tutorial-Guided"],
    details: [
      {
        heading: "Purpose",
        body: (
          <>
            I wanted to push my SolidWorks skills up a steep learning curve, so over two months I set out to rebuild the Aston Martin One-77
            entirely from scratch. I followed a guided tutorial from{" "}
            <a href="https://www.linkedin.com/company/learnsolidworks/" target="_blank" rel="noopener">
              LearnSOLIDWORKS.com
            </a>
            , led by{" "}
            <a href="https://www.linkedin.com/in/zuyderduyn/" target="_blank" rel="noopener">
              Jan-Willem Zuyderduyn
            </a>
            , rather than working from my own design — a deliberate choice to learn advanced surfacing technique before applying it to my own
            projects.
          </>
        ),
      },
      {
        heading: "Design",
        body: "The body relies heavily on 3D projected curves to raise the level of surface detail, and ruled surfaces to fill patches and add debossed details like the headlight backplates and door handles. I pushed past the tutorial's base scope by designing a custom steering system so the front wheels actually turn.",
      },
      {
        heading: "Building it in real life",
        body: "This was a full digital build: assembling the tires, rims, and steering system into the rest of the modelled car, and using surface modelling throughout to capture the intricate character lines seen on modern automotive bodies.",
      },
      {
        heading: "What I learned",
        body: "I couldn't rebuild this car from scratch without the tutorial yet — but that's not really the point. It gave me the fundamentals of surface modelling, which is exactly the barrier that was stopping me from starting my own personal projects with well-designed, complex components.",
      },
    ],
  },
  {
    rev: "REV E",
    video: "Drawer.mp4",
    title: "Custom Drawer Tower",
    summary: "A 3D printed drawer tower, designed using SolidWorks, fitted with 15 small drawers, 1 medium, and 1 large drawer.",
    tags: ["SolidWorks", "For Fun", "3D Printing"],
    model: {
      file: "drawer.glb",
      parts: [
        {
          match: ["Drawer_Rack"],
          title: "Tower shell",
          body: "Printed at 5% infill, with material cut away between the supporting shelves, which took 2 hours off the print.",
        },
        {
          match: ["DrawerS"],
          title: "Small drawers ×15",
          body: "Each drawer's profile is 0.3 mm smaller than its slot, so they slide in smoothly. I now use 0.3 mm for every sliding fit I print.",
        },
        {
          match: ["DrawerM"],
          title: "Medium drawer",
          body: "Two small slots wide, for the bulkier parts of the Arduino kit.",
        },
        {
          match: ["DrawerL"],
          title: "Large drawer",
          body: "Three slots wide along the bottom row, for boards and cables. Every handle is a Pokéball, just for fun.",
        },
      ],
      drawers: [
        { node: "DrawerL", contents: "jumpers", label: "Jumper wires" },
        { node: "DrawerM", contents: "lcd", label: "16x2 LCD" },
        { node: "DrawerS-2", contents: "resistors", label: "Resistors" },
        { node: "DrawerS-8", contents: "leds", label: "LEDs" },
        { node: "DrawerS-10", contents: "capacitors", label: "Capacitors" },
        { node: "DrawerS-14", contents: "buttons", label: "Push buttons" },
      ],
    },
    details: [
      {
        heading: "Purpose",
        body: "Starting on my arduino kit, I noticed how messy it would get to play with different sensors, switches, and resistors. This motivated me to build my own drawer tower, where I could control exactly how many drawers I needed, and how much desk space it would occupy.",
      },
      {
        heading: "Design",
        body: "I noticed the long print time when I first created the design. This was due to an overly high infill density, and an inefficient structure for space optimization. I used a 5% infill density and removed material between supporting shelves to reduce 2 hours of print time! I also added pokeballs as door handles for fun!",
      },
      {
        heading: "Building it in real life",
        body: "The build was not hard to assemble because of it's simplicity but more importantly, my attention to tolerance. The drawers had a profile that was 0.3 mm lower than the hold profiles in the hull of the drawer tower. This ensured a smooth fit for all my drawers as shown in the video.",
      },
      {
        heading: "What I learned",
        body: "I use the 0.3 mm tolerance for all sliding parts in my prints now as they fit precisely. This project taught me to minimize print times by decreasing infill density, and removing uneccesary material to ensure cost and time efficiency. P.S. Mom liked it so much I have to print one for her now :).",
      },
    ],
  },
  {
    rev: "REV F",
    video: "battery-thumb.mp4",
    title: "Battery Enclosure — SIEMENS FSGP 2026 Challenge",
    summary:
      "A forced-air battery enclosure for 48 cells in six modules, designed with Albert Kalayil for the SIEMENS challenge at FSGP 2026 and checked with CFD and thermal simulation: no cell went over the 140 °F limit.",
    tags: ["CFD", "Thermal Analysis", "Onshape", "Airflow Design"],
    media: [
      {
        src: "img/battery/thermal-sim.jpg",
        caption: "Figure 2: temperature simulation of the enclosure, cut through the modules. The hottest cells, in the middle of the lower row, peak at 137.4 °F, under the 140 °F limit.",
      },
      {
        src: "img/battery/airflow-sim.jpg",
        caption: "Figure 3: airflow and velocity simulation. Air enters the chamber at the bottom, is forced up through the diagonal paths between the cells, and leaves through the three exhaust fans on top.",
      },
      {
        src: "img/battery/inlets-front.jpg",
        caption: "Figure 1 (front): the forced-air inlets (green) and exhaust outlets (blue) on the enclosure.",
      },
      {
        src: "img/battery/inlets-rear.jpg",
        caption: "Figure 1 (rear): the other side of the enclosure, with its inlet and the three exhaust outlets.",
      },
    ],
    logo: "img/solar-car-logo.png", // University of Calgary Solar Car Team
    model: {
      file: "battery.glb",
      figures: true,
      section: true,
      // the report's velocity plot (Figure 3), redrawn: in at the four inlets (one at the front, three at the back of
      // the air chamber), round the chamber, up the diagonal channels between the cells' columns and out the three
      // fans; the fastest air runs up a channel on the right, as in the plot
      airflow: {
        inlets: [
          { at: [0.081, 0.039, 0.213], dir: [0, 0, -1], r: 0.032 },
          { at: [-0.0345, 0.039, 0.112], dir: [0, 0, 1], r: 0.032 },
          { at: [0.081, 0.039, 0.112], dir: [0, 0, 1], r: 0.032 },
          { at: [0.1955, 0.039, 0.112], dir: [0, 0, 1], r: 0.032 },
        ],
        outlets: [
          { at: [-0.0835, 0.196, 0.1625], r: 0.04 },
          { at: [0.039, 0.196, 0.1625], r: 0.04 },
          { at: [0.1595, 0.196, 0.1625], r: 0.04 },
        ],
        cells: "Cell",
        slope: 0.5588,
        box: { x: [-0.15, 0.262], z: [0.12, 0.205] },
        chamber: [0.004, 0.074],
        modules: [0.077, 0.189],
        channelZ: [0.146, 0.181],
        fast: [
          { channel: 0.241, boost: 0.6 },
          { channel: 0.039, boost: 0.22 },
        ],
        note: "An illustration of how the air moved in the report's velocity plot (Figure 3), not the simulation data itself: in through the four inlets, round the chamber at the bottom, up the channels between the cells and out through the three fans.",
      },
      thermal: {
        min: 68,
        max: 137.4,
        unit: "°F",
        // an illustration of the report's temperature plot: the air chamber at the bottom stays near the 80 °F inlet
        // air, the modules warm up above it, the cells in the middle of the lower row (module 2) are the hottest, the
        // middle of the upper row is next, and the right-hand modules run cooler than the left
        base: 71,
        warm: 34,
        above: 0.3,
        blend: 0.12,
        tilt: -9,
        spots: [
          { u: 0.535, v: 0.52, r: 0.085, rise: 32 },
          { u: 0.46, v: 0.78, r: 0.09, rise: 12 },
        ],
        note: "An illustration of where the report's simulation found the hot spots (Figure 2), not the simulation data itself. Peak cell temperature: 137.4 °F.",
      },
      explode: {
        axis: "z",
        spread: 0.9,
        // back to front along the cells' axis: the enclosure, each module's back plates, the cells, the front plates
        layers: [["Enclosure"], ["Plate Back"], ["Cell"], ["Plate Front"]],
      },
      parts: [
        {
          match: ["Enclosure"],
          title: "Enclosure",
          pin: [0.5, 0.97, 0.55],
          body: "Four 2.5 in forced-air inlets (25 mph, 80 °F ambient) feed the chamber at the bottom. Three 3.2 in exhaust fans on top move 35 CFM each, for 6 W of fan power in total.",
        },
        {
          match: ["Cell M2"],
          title: "Hottest module",
          pin: [0.5, 0.5, 1],
          body: "The middle of the lower row runs hottest, peaking at 137.4 °F. That's under the 140 °F limit, and no cell in the pack went over it.",
        },
        {
          match: ["Cell"],
          title: "48 cells",
          pin: [0.12, 0.85, 1],
          body: "Six modules of 8 cells. The plates holding the cells couldn't be changed, so the modules are packed as tightly as possible and the air is steered along the diagonal paths between the cells.",
        },
        {
          match: ["Plate Front"],
          title: "Module plates",
          pin: [0.9, 0.85, 1],
          body: "The fixed module plates set the cell spacing. The enclosure's internal air volume, 334.08 in³, was found by filling it with an auto-generated fluid region in the simulation.",
        },
      ],
    },
    details: [
      {
        heading: "Purpose",
        body: "For the SIEMENS challenge at FSGP 2026, Albert Kalayil and I designed a battery enclosure for six modules of 8 cells each. The goal was to keep every cell under 140 °F while keeping the enclosure itself as small as possible.",
      },
      {
        heading: "Design",
        body: "The plates holding the cells were fixed, so we packed the modules as tightly as their geometry allowed and shaped the enclosure to force air along the diagonal paths between the cells. Four 2.5 in inlets bring in air at 25 mph and 80 °F into a chamber below the modules, and three 3.2 in fans on top exhaust 35 CFM each, using 6 W in total.",
      },
      {
        heading: "CFD and thermal analysis",
        body: "We ran a combined airflow and heat-transfer simulation of the whole enclosure. The velocity plot showed the air rising through the diagonal channels between the cells, and the temperature plot put the hottest cells in the middle of the lower row, peaking at 137.4 °F. Zero cells went over the 140 °F limit. Use the Thermal view in the 3D model above to see where the hot spots were.",
      },
      {
        heading: "What I'd improve",
        body: "With more time, we would reshape the inside of the enclosure to tidy up some of the uncontrolled airflow lines, and spread out the concentrated hot areas around the middle modules.",
      },
    ],
  },
];

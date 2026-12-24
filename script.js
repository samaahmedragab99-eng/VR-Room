/* =================================
   CAMERA MOVEMENT CONTROLS
================================= */

const view = document.getElementById("view");

const startPosition = {
  x: 0,
  y: 1.6,
  z: 0
};

const moveStep = 0.25;

function moveCamera(direction) {

  const position = view.object3D.position;

  if (direction === "up") {
    position.z -= moveStep;
  }

  if (direction === "down") {
    position.z += moveStep;
  }

  if (direction === "left") {
    position.x -= moveStep;
  }

  if (direction === "right") {
    position.x += moveStep;
  }

}

document.getElementById("moveUp").addEventListener("click", function () {
  moveCamera("up");
});

document.getElementById("moveDown").addEventListener("click", function () {
  moveCamera("down");
});

document.getElementById("moveLeft").addEventListener("click", function () {
  moveCamera("left");
});

document.getElementById("moveRight").addEventListener("click", function () {
  moveCamera("right");
});


/* =================================
   CAMERA RESET
================================= */

document.getElementById("cameraReset").addEventListener("click", function () {

  view.object3D.position.set(
    startPosition.x,
    startPosition.y,
    startPosition.z
  );

});


/* =================================
   WALL COLOR CONTROLS
================================= */

document.getElementById("wallA").addEventListener("click", function () {
  document.getElementById("backWall").setAttribute("color", "#FFF5E6");
  document.getElementById("leftWall").setAttribute("color", "#FFF5E6");
  document.getElementById("rightWall").setAttribute("color", "#FFF5E6");
});

document.getElementById("wallB").addEventListener("click", function () {
  document.getElementById("backWall").setAttribute("color", "#A8B5A0");
  document.getElementById("leftWall").setAttribute("color", "#A8B5A0");
  document.getElementById("rightWall").setAttribute("color", "#A8B5A0");
});


/* =================================
   BED FABRIC CONTROLS
================================= */

document.getElementById("bedA").addEventListener("click", function () {
  document.getElementById("mattress").setAttribute("color", "#DCC8A8");
  document.getElementById("pillow").setAttribute("color", "#F5EBDD");
});

document.getElementById("bedB").addEventListener("click", function () {
  document.getElementById("mattress").setAttribute("color", "#AFC8D8");
  document.getElementById("pillow").setAttribute("color", "#E5EDF2");
});


/* =================================
   BEDROOM LAYOUT CONTROLS
================================= */

document.getElementById("layoutA").addEventListener("click", function () {
  document.getElementById("bedLayout").setAttribute("position", "0 0 0");
});

document.getElementById("layoutB").addEventListener("click", function () {
  document.getElementById("bedLayout").setAttribute("position", "-0.25 0 0");
});


/* =================================
   RESET DESIGN
================================= */

document.getElementById("reset").addEventListener("click", function () {

  // Restore wall color
  document.getElementById("backWall").setAttribute("color", "#FFF5E6");
  document.getElementById("leftWall").setAttribute("color", "#FFF5E6");
  document.getElementById("rightWall").setAttribute("color", "#FFF5E6");

  // Restore bed fabric
  document.getElementById("mattress").setAttribute("color", "#DCC8A8");
  document.getElementById("pillow").setAttribute("color", "#F5EBDD");

  // Restore original layout
  document.getElementById("bedLayout").setAttribute("position", "0 0 0");

});


/* =================================
   MOBILE VR SYSTEM
================================= */

const scene = document.querySelector("a-scene");

const enterButton = document.getElementById("enter");
const exitButton = document.getElementById("exit");
const recenterButton = document.getElementById("recenter");

const designPanel = document.getElementById("design");
const statusText = document.getElementById("status");

scene.addEventListener("loaded", function () {

  const THREE = AFRAME.THREE;
  const renderer = scene.renderer;

  // Stereo camera creates two eye views
  const stereo = new THREE.StereoCamera();

  stereo.eyeSep = 0.064;
  stereo.aspect = 0.5;

  // Keep original renderer
  const originalRender = renderer.render.bind(renderer);

  const size = new THREE.Vector2();

  let active = false;
  let savedRotation = null;
  let rawOrientation = null;
  let referenceOrientation = null;

  const euler = new THREE.Euler();
  const quaternion = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);

  const correction = new THREE.Quaternion(
    -Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)
  );

  const degreesToRadians = THREE.MathUtils.degToRad;


  /* DEVICE ORIENTATION */

  function orientationHandler(event) {

    if (
      event.alpha === null ||
      event.beta === null ||
      event.gamma === null
    ) {
      statusText.textContent = "Sensor data unavailable";
      return;
    }

    const screenAngle =
      screen.orientation?.angle ?? window.orientation ?? 0;

    euler.set(
      degreesToRadians(event.beta),
      degreesToRadians(event.alpha),
      -degreesToRadians(event.gamma),
      "YXZ"
    );

    rawOrientation = new THREE.Quaternion()
      .setFromEuler(euler)
      .multiply(correction)
      .multiply(
        quaternion.setFromAxisAngle(
          zAxis,
          -degreesToRadians(screenAngle)
        )
      );

    if (!referenceOrientation) {
      referenceOrientation = rawOrientation.clone();
      statusText.textContent = "Tracking Active";
    }

    // Update camera rotation
    view.object3D.quaternion.copy(
      savedRotation.clone().multiply(
        referenceOrientation.clone().invert().multiply(rawOrientation)
      )
    );
  }


  /* SPLIT SCREEN RENDERING */

  renderer.render = function (world, camera) {

    if (!active || camera !== scene.camera) {
      return originalRender(world, camera);
    }

    camera.updateMatrixWorld(true);
    stereo.update(camera);

    renderer.getSize(size);

    const width = Math.floor(size.x / 2);
    const height = size.y;

    renderer.setScissorTest(true);

    // Left eye
    renderer.setViewport(0, 0, width, height);
    renderer.setScissor(0, 0, width, height);

    originalRender(world, stereo.cameraL);

    // Right eye
    renderer.setViewport(width, 0, size.x - width, height);
    renderer.setScissor(width, 0, size.x - width, height);

    originalRender(world, stereo.cameraR);

    // Restore normal viewport
    renderer.setScissorTest(false);
    renderer.setViewport(0, 0, size.x, height);
  };


  /* ENTER VR */

  enterButton.addEventListener("click", async function () {

    if (!window.isSecureContext) {
      statusText.textContent = "Please use HTTPS";
      return;
    }

    if (!window.DeviceOrientationEvent) {
      statusText.textContent = "Orientation unavailable on this device";
      return;
    }

    // Request permission on iPhone when required
    try {

      if (
        typeof DeviceOrientationEvent.requestPermission === "function"
      ) {

        const permission =
          await DeviceOrientationEvent.requestPermission();

        if (permission !== "granted") {
          statusText.textContent = "Motion permission denied";
          return;
        }
      }

    } catch (error) {
      statusText.textContent = "Sensor permission failed";
      return;
    }

    // Save original camera rotation
    savedRotation = view.object3D.quaternion.clone();

    referenceOrientation = null;
    rawOrientation = null;

    // Disable normal camera controls
    view.setAttribute("look-controls", "enabled", false);
    view.setAttribute("wasd-controls", "enabled", false);

    // Activate stereo view
    active = true;

    designPanel.hidden = true;
    enterButton.hidden = true;
    exitButton.hidden = false;
    recenterButton.hidden = false;

    statusText.textContent =
      "Waiting for sensor data. Hold phone horizontally.";

    window.addEventListener(
      "deviceorientation",
      orientationHandler
    );

  });


  /* RECENTER */

  recenterButton.addEventListener("click", function () {

    if (rawOrientation) {
      referenceOrientation = rawOrientation.clone();
      statusText.textContent = "View Recentered";
    }

  });


  /* EXIT VR */

  exitButton.addEventListener("click", function () {

    active = false;

    window.removeEventListener(
      "deviceorientation",
      orientationHandler
    );

    if (savedRotation) {
      view.object3D.quaternion.copy(savedRotation);
    }

    // Restore camera controls
    view.setAttribute("look-controls", "enabled", true);
    view.setAttribute("wasd-controls", "enabled", true);

    // Restore design controls
    designPanel.hidden = false;
    enterButton.hidden = false;
    exitButton.hidden = true;
    recenterButton.hidden = true;

    statusText.textContent = "Normal View";

  });

});
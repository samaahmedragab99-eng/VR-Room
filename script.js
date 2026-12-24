
// Wall Color Controls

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


// Bed Fabric Controls

document.getElementById("bedA").addEventListener("click", function () {
  document.getElementById("mattress").setAttribute("color", "#DCC8A8");
  document.getElementById("pillow").setAttribute("color", "#F5EBDD");
});

document.getElementById("bedB").addEventListener("click", function () {
  document.getElementById("mattress").setAttribute("color", "#AFC8D8");
  document.getElementById("pillow").setAttribute("color", "#E5EDF2");
});


// Bedroom Layout Controls

document.getElementById("layoutA").addEventListener("click", function () {
  document.getElementById("bedLayout").setAttribute("position", "0 0 0");
});

document.getElementById("layoutB").addEventListener("click", function () {
  document.getElementById("bedLayout").setAttribute("position", "-0.25 0 0");
});


// Reset Design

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

$(function () {
  var target1 = $("#parallax-01");
  var target2 = $("#parallax-02");
  var targetR = $("#parallax-r");
  var targetFactor = 0.5;
  var rTargetFactor = 0.52;

  function updateParallax() {
    var scrollY = $(window).scrollTop();

    if (target1.length) {
      var pos1 = target1.offset().top;
      target1.css("background-position-y", (scrollY - pos1) * targetFactor + "px");
    }

    if (target2.length) {
      var pos2 = target2.offset().top;
      target2.css("background-position-y", (scrollY - pos2) * targetFactor + "px");
    }

    if (targetR.length) {
      var posR = targetR.offset().top;
      targetR.css("background-position-y", (scrollY - posR) * rTargetFactor + "px");
    }
  }

  // Run immediately on load, scroll, and resize so initial position is never desynced
  updateParallax();
  $(window).on("load scroll resize", updateParallax);

  // Recalculate whenever dynamic embeds (X, Instagram, Spreadshop) change page height
  if (typeof ResizeObserver !== "undefined") {
    var ro = new ResizeObserver(updateParallax);
    ro.observe(document.body);
  }
});

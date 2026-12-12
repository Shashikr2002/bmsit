 
(function ($) {

    "use strict";

    // Multi-level dropdown menu
    $('.dropdown-menu [data-submenu-toggle]').on('click', function (e) {
        e.preventDefault();
        e.stopPropagation();

        var $submenuItem = $(this).closest('.dropdown-submenu');
        var isOpening = !$submenuItem.hasClass('show-submenu');

        $submenuItem.siblings('.show-submenu').each(function () {
            $(this).removeClass('show-submenu')
                .find('[data-submenu-toggle]').attr('aria-expanded', 'false');
        });
        $submenuItem.toggleClass('show-submenu', isOpening);
        $(this).attr('aria-expanded', isOpening ? 'true' : 'false');
    });

    $('.nav-item.dropdown').on('hidden.bs.dropdown', function () {
        $(this).find('.dropdown-submenu').removeClass('show-submenu');
        $(this).find('[data-submenu-toggle]').attr('aria-expanded', 'false');
    });

    $('#main_nav').on('show.bs.offcanvas', function () {
        $('[data-bs-target="#main_nav"]').attr('aria-expanded', 'true');
    }).on('hidden.bs.offcanvas', function () {
        $('[data-bs-target="#main_nav"]').attr('aria-expanded', 'false');
        $(this).find('.dropdown-menu.show, .nav-item.show').removeClass('show');
        $(this).find('.dropdown-submenu').removeClass('show-submenu');
        $(this).find('[data-bs-toggle="dropdown"], [data-submenu-toggle]')
            .attr('aria-expanded', 'false');
    });


    // data-background    
    $(document).on('ready', function () {
        $("[data-background]").each(function () {
            $(this).css("background-image", "url(" + $(this).attr("data-background") + ")");
        });
    });


    // navbar Search
    if ($('.search-box-outer').length) {
        $('.search-box-outer').on('click', function () {
            $('body').addClass('search-active');
        });
        $('.close-search').on('click', function () {
            $('body').removeClass('search-active');
        });
    }


    // wow init
    new WOW().init();


    // hero slider
   $('.hero-slider').owlCarousel({
    loop: true,
    nav: true,
    dots: false,
    margin: 0,
    autoplay: true,
    autoplayHoverPause: false,
    autoplayTimeout: 3000,
    smartSpeed: 700,
    items: 1,

    navText: [
        "<i class='fas fa-long-arrow-left'></i>",
        "<i class='fas fa-long-arrow-right'></i>"
    ],

    onInitialized: function(event) {
        var $firstAnimatingElements = $('.owl-item')
            .eq(event.item.index)
            .find("[data-animation]");
        doAnimations($firstAnimatingElements);
    },

    onChanged: function(event) {
        var $firstAnimatingElements = $('.owl-item')
            .eq(event.item.index)
            .find("[data-animation]");
        doAnimations($firstAnimatingElements);
    }
});

function doAnimations(elements) {
    var animationEndEvents = 'webkitAnimationEnd mozAnimationEnd MSAnimationEnd oanimationend animationend';

    elements.each(function () {
        var $this = $(this);

        var $animationDelay = $this.data('delay');
        var $animationDuration = $this.data('duration');
        var $animationType = 'animated ' + $this.data('animation');

        $this.css({
            'animation-delay': $animationDelay,
            '-webkit-animation-delay': $animationDelay,
            'animation-duration': $animationDuration,
            '-webkit-animation-duration': $animationDuration
        });

        $this.addClass($animationType).one(animationEndEvents, function () {
            $this.removeClass($animationType);
        });
    });
}


    // testimonial-slider
    $('.testimonial-slider').owlCarousel({
    loop: true,
    margin: 15,
    nav: false,
    dots: true,
    autoplay: true,
    autoplayTimeout: 4000,
    responsive: {
        0: {
            items: 1
        },
        600: {
            items: 2
        },
        1000: {
            items: 4
        }
    },
    onInitialized: numberDots,
    onRefreshed: numberDots
});

function numberDots(event) {
    $('.testimonial-slider .owl-dot').each(function(index) {
        $(this).find('span').text(index + 1);
    });
}


    // event-slider
    $('.event-slider').owlCarousel({
        loop: true,
        margin: 25,
        nav: true,
        dots: true,
        autoplay: false,
        navText: [
            "<i class='fas fa-angle-left'></i>",
            "<i class='fas fa-angle-right'></i>"
        ],
        responsive: {
            0: {
                items: 1
            },
            600: {
                items: 2
            },
            1000: {
                items: 3
            }
        }
    });


    // department-slider
    $('.department-slider').owlCarousel({
        loop: true,
        margin: 25,
        nav: true,
        dots: true,
        autoplay: false,
        navText: [
            "<i class='fas fa-angle-left'></i>",
            "<i class='fas fa-angle-right'></i>"
        ],
        responsive: {
            0: {
                items: 1
            },
            600: {
                items: 2
            },
            1000: {
                items: 4
            }
        }
    });


    // partner-slider
    $('.partner-slider').owlCarousel({
        loop: true,
        margin:10,
        nav: false,
        dots: false,
        autoplay: true,
        responsive: {
            0: {
                items: 3
            },
            600: {
                items: 3
            },
            1000: {
                items:9
            }
        }
    });


    // preloader
    $(window).on('load', function () {
        $(".preloader").fadeOut("slow");
    });


    // fun fact counter
    $('.counter').countTo();
    $('.counter-box').appear(function () {
        $('.counter').countTo();
    }, {
        accY: -100
    });


    // magnific popup init
    $(".popup-gallery").magnificPopup({
        delegate: '.popup-img',
        type: 'image',
        gallery: {
            enabled: true
        },
    });

    $(".popup-youtube, .popup-vimeo, .popup-gmaps").magnificPopup({
        type: "iframe",
        mainClass: "mfp-fade",
        removalDelay: 160,
        preloader: false,
        fixedContentPos: false
    });



    // scroll to top
    $(window).on('scroll',function () {
        if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
            $("#scroll-top").addClass('active');
        } else {
            $("#scroll-top").removeClass('active');
        }
    });

    $("#scroll-top").on('click', function () {
        $("html, body").animate({ scrollTop: 0 }, 1500);
        return false;
    });


    // navbar fixed top
    $(window).on('scroll', function () {
        if ($(this).scrollTop() > 50) {
            $('.navbar').addClass("fixed-top");
        } else {
            $('.navbar').removeClass("fixed-top");
        }
    });


    // project filter
    $(window).on('load', function () {
        if ($(".filter-box").children().length > 0) {
            $(".filter-box").isotope({
                itemSelector: '.filter-item',
                masonry: {
                    columnWidth: 1
                },
            });

            $('.filter-btn').on('click', 'li', function () {
                var filterValue = $(this).attr('data-filter');
                $(".filter-box").isotope({ filter: filterValue });
            });

            $(".filter-btn li").each(function () {
                $(this).on("click", function () {
                    $(this).siblings("li.active").removeClass("active");
                    $(this).addClass("active");
                });
            });
        }
    });


    // progress bar
    $(document).ready(function(){
        var progressBar = $('.progress');
        if(progressBar.length) {
        progressBar.each(function () {
            var Self = $(this);
            Self.appear(function () {
            var progressValue = Self.data('value');
            Self.find('.progress-bar').animate({
                width:progressValue+'%'           
            }, 1000);
            });
        })
        }
    });


    // countdown
    if ($('#countdown').length) {
        $('#countdown').countdown('2030/01/30', function (event) {
            $(this).html(event.strftime('' + '<div class="row">' + '<div class="col countdown-single">' + '<h2 class="mb-0">%-D</h2>' + '<h5 class="mb-0">Day%!d</h5>' + '</div>' + '<div class="col countdown-single">' + '<h2 class="mb-0">%H</h2>' + '<h5 class="mb-0">Hours</h5>' + '</div>' + '<div class="col countdown-single">' + '<h2 class="mb-0">%M</h2>' + '<h5 class="mb-0">Minutes</h5>' + '</div>' + '<div class="col countdown-single">' + '<h2 class="mb-0">%S</h2>' + '<h5 class="mb-0">Seconds</h5>' + '</div>' + '</div>'));
        });
    }


    // copywrite date
    let date = new Date().getFullYear();
    $("#date").html(date);


})(jQuery);






// Latest Updates & Enquiries open==========================================


document.querySelectorAll(".update-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {

        document.querySelectorAll(".update-tab").forEach(function (item) {
            item.classList.remove("active");
        });

        document.querySelectorAll(".updates-list").forEach(function (list) {
            list.classList.remove("active");
        });

        tab.classList.add("active");

        document.getElementById(tab.dataset.tab).classList.add("active");
    });
});
// Latest Updates & Enquiries end==========================================





$(document).ready(function () {
    $('.achievers-slider').owlCarousel({
        loop: true,
        margin: 15,
        nav: true,
        dots:false,
        autoplay: true,
        autoplayTimeout: 3000,
        autoplaySpeed: 700,
        autoplayHoverPause: false,
        smartSpeed: 700,
        navText: [
            '<i class="fas fa-chevron-left"></i>',
            '<i class="fas fa-chevron-right"></i>'
        ],
        responsive: {
            0: { items: 2 },
            576: { items: 2 },
            768: { items: 2 },
            1000: { items: 3 }
        }
    });
});



// ================================================


$(document).ready(function () {
    $('.campus-tour-slider').owlCarousel({
        loop: true,
        margin: 0,
        nav: true,
        dots: false,
        autoplay: true,
        autoplayTimeout: 3000,
        autoplaySpeed: 700,
        autoplayHoverPause: false,
        smartSpeed: 700,
        items: 1,
        navText: [
            '<i class="fas fa-chevron-left"></i>',
            '<i class="fas fa-chevron-right"></i>'
        ]
    });
});


// gallery new section




$(document).ready(function () {

    // Duplicate images for continuous scrolling
    $('.gallery-track').each(function () {
        var track = $(this);
        track.append(track.children().clone());
    });

    // Image Popup
    $('.campus-gallery').magnificPopup({
        delegate: 'a.popup-img',
        type: 'image',
        gallery: {
            enabled: true
        },
        mainClass: 'mfp-fade',
        removalDelay: 200,
        image: {
            verticalFit: true
        }
    });

});




 $(document).ready(function () {

    $('.hostel-life-slider').owlCarousel({
        items: 1,
        loop: true,
        margin: 0,
        nav: true,
        dots: true,
        autoplay: true,
        autoplayTimeout: 3000,
        autoplayHoverPause: false,
        smartSpeed: 800,
        navText: [
            '<i class="fas fa-angle-left"></i>',
            '<i class="fas fa-angle-right"></i>'
        ]
    });

});

 // =================collapse menu===============================

document.addEventListener("DOMContentLoaded", function () {

    const groups = document.querySelectorAll(".mega-course-group");

    groups.forEach(function (group) {

        const toggle = group.querySelector(
            ":scope > .mega-course-title.mega-course-toggle"
        );

        const submenu = group.querySelector(
            ":scope > .mega-menu-item"
        );

        if (!toggle || !submenu) return;

        toggle.addEventListener("click", function (e) {

            e.preventDefault();
            e.stopPropagation();

            const isOpen = submenu.classList.contains("is-open");

            // Close all other menus
            groups.forEach(function (otherGroup) {

                const otherToggle = otherGroup.querySelector(
                    ":scope > .mega-course-title.mega-course-toggle"
                );

                const otherSubmenu = otherGroup.querySelector(
                    ":scope > .mega-menu-item"
                );

                if (!otherSubmenu || otherSubmenu === submenu) return;

                if (otherSubmenu.classList.contains("is-open")) {

                    otherSubmenu.style.height =
                        otherSubmenu.scrollHeight + "px";

                    otherSubmenu.offsetHeight;

                    otherSubmenu.classList.remove("is-open");
                    otherSubmenu.style.height = "0px";

                    if (otherToggle) {
                        otherToggle.classList.remove("is-open");
                    }
                }

            });

            // Close current menu
            if (isOpen) {

                submenu.style.height = submenu.scrollHeight + "px";

                submenu.offsetHeight;

                submenu.classList.remove("is-open");
                submenu.style.height = "0px";

                toggle.classList.remove("is-open");

            } 
            // Open current menu
            else {

                submenu.classList.add("is-open");

                submenu.style.height =
                    submenu.scrollHeight + "px";

                toggle.classList.add("is-open");

                submenu.addEventListener("transitionend", function handler(event) {

                    if (event.propertyName === "height" &&
                        submenu.classList.contains("is-open")) {

                        submenu.style.height = "auto";
                        submenu.removeEventListener("transitionend", handler);

                    }

                });

            }

        });

    });

});






  
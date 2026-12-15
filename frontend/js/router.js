

(function() {
    'use strict';

    const Router = {
        routes: {
            '/': 'views/home.html',
            '/plans': 'views/home.html',
            '/login': 'views/login.html',
            '/register': 'views/register.html',
            '/dashboard': 'views/dashboard.html',
            '/classes': 'views/classes.html',
            '/trainers': 'views/trainers.html',
            '/profile': 'views/profile.html',
            '/bookings': 'views/bookings.html',
            '/admin': 'views/admin.html'
        },

        // The page script (js/pages/*.js) that fills each view with data from the API.
        // router.js is loaded last in index.html, so all page objects exist here.
        pages: {
            '/': HomePage, '/plans': HomePage, '/login': LoginPage, '/register': RegisterPage,
            '/dashboard': DashboardPage, '/classes': ClassesPage, '/trainers': TrainersPage,
            '/profile': ProfilePage, '/bookings': BookingsPage, '/admin': AdminPage
        },

        // Who may open which view. This is user experience only: the backend checks every request.
        loginRequired: ['/dashboard', '/profile', '/bookings', '/admin'],
        adminOnly: ['/admin'],
        userOnly: ['/dashboard', '/bookings'],   // the admin's account page is the admin panel
        guestOnly: ['/login', '/register'],

        init: function() {
            
            window.addEventListener('hashchange', () => this.handleRoute());
            
            window.addEventListener('load', () => this.handleRoute());

            this.attachNavListeners();
            this.attachMobileMenuListeners();
            toastr.options = { positionClass: 'toast-bottom-right', timeOut: 3500, preventDuplicates: true };
            const year = document.getElementById('copyright-year');
            if (year) year.textContent = new Date().getFullYear();
        },

        handleRoute: function() {
            const hash = window.location.hash.slice(1) || '/';
            this.updateRoleUi();

            // Special routes without a view.
            if (hash === '/logout') { Auth.logout(); return; }
            if (hash === '/account') { this.redirect(Auth.isLoggedIn() ? Auth.homeRoute() : '/login'); return; }

            // Guards: not logged in -> login page; wrong role -> a message and the right page.
            if (this.loginRequired.includes(hash) && !Auth.isLoggedIn()) {
                toastr.warning('Please log in first.');
                this.redirect('/login');
                return;
            }
            if (this.adminOnly.includes(hash) && !Auth.isAdmin()) {
                toastr.error('You do not have permission to open this page.');
                this.redirect(Auth.homeRoute());
                return;
            }
            if ((this.userOnly.includes(hash) && Auth.isAdmin()) || (this.guestOnly.includes(hash) && Auth.isLoggedIn())) {
                this.redirect(Auth.homeRoute());
                return;
            }

            const route = this.routes[hash];

            if (route) {
                this.loadView(route, hash);
            } else {
                this.loadView('views/home.html', '/');
            }

            
            this.updateActiveNav(hash);
        },

        loadView: function(viewPath, route) {
            const contentDiv = document.getElementById('app-content');
            
            contentDiv.innerHTML = '<div class="loader" style="margin: 100px auto;"></div>';

            fetch(viewPath)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('View not found');
                    }
                    return response.text();
                })
                .then(html => {
                    contentDiv.innerHTML = html;
                    
                    
                    window.scrollTo(0, 0);
                    
                    
                    this.reinitPlugins();
                    this.startPage(route);
                    if (route === '/plans') {
                        requestAnimationFrame(() => {
                            const plans = document.getElementById('our-plans');
                            if (plans) plans.scrollIntoView({ behavior: 'auto', block: 'start' });
                        });
                    }
                    
                    
                    this.closeMobileMenu();
                })
                .catch(error => {
                    console.error('Error loading view:', error);
                    contentDiv.innerHTML = `
                        <div style="text-align: center; padding: 100px 20px; background: #151515;">
                            <h2 style="color: #f36100;">Page Not Found</h2>
                            <p style="color: #c4c4c4;">The page you're looking for doesn't exist.</p>
                            <a href="#/" class="primary-btn" style="margin-top: 20px;">Go Home</a>
                        </div>
                    `;
                });
        },

        // Puts role-guest / role-user / role-admin on <body>; CSS shows the matching menu items.
        updateRoleUi: function() {
            const user = Auth.getUser();
            const role = user ? (user.role === Constants.ADMIN_ROLE ? 'admin' : 'user') : 'guest';
            document.body.classList.remove('role-guest', 'role-user', 'role-admin');
            document.body.classList.add('role-' + role);
        },

        redirect: function(route) {
            if (window.location.hash === '#' + route) { this.handleRoute(); }
            else { window.location.hash = route; }
        },

        // Runs the page script of the view every time the view is shown.
        startPage: function(route) {
            const page = this.pages[route];
            if (page && typeof page.init === 'function') { page.init(); }
        },

        attachMobileMenuListeners: function() {
            // Delegated listeners work even when the menu is rendered or updated later.
            document.addEventListener('click', (event) => {
                const opener = event.target.closest('.canvas-open');
                const closer = event.target.closest('.canvas-close');
                const overlay = event.target.closest('.offcanvas-menu-overlay');
                const mobileLink = event.target.closest('.offcanvas-menu-wrapper a');
                const menu = document.querySelector('.offcanvas-menu-wrapper');
                const backdrop = document.querySelector('.offcanvas-menu-overlay');
                if (opener) {
                    event.preventDefault();
                    if (menu && backdrop) {
                        menu.classList.add('show-offcanvas-menu-wrapper');
                        backdrop.classList.add('active');
                        opener.setAttribute('aria-expanded', 'true');
                    }
                } else if (closer || overlay || mobileLink) {
                    this.closeMobileMenu();
                }
            });
            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') this.closeMobileMenu();
            });
        },

        attachNavListeners: function() {
            
            document.addEventListener('click', (e) => {
                if (e.target.classList.contains('nav-link')) {
                    e.preventDefault();
                    const href = e.target.getAttribute('href');
                    if (href && href.startsWith('#/')) {
                        window.location.hash = href.slice(1);
                    }
                }
            });
        },

        updateActiveNav: function(currentRoute) {
            
            const navLinks = document.querySelectorAll('.nav-menu ul li');
            navLinks.forEach(li => li.classList.remove('active'));

            
            const activeLink = document.querySelector(`.nav-menu a[href="#${currentRoute}"]`);
            if (activeLink) {
                activeLink.parentElement.classList.add('active');
            }
        },

        closeMobileMenu: function() {
            const menuWrapper = document.querySelector('.offcanvas-menu-wrapper');
            const overlay = document.querySelector('.offcanvas-menu-overlay');
            
            if (menuWrapper) {
                menuWrapper.classList.remove('show-offcanvas-menu-wrapper');
            }
            if (overlay) {
                overlay.classList.remove('active');
            }
            const opener = document.querySelector('.canvas-open');
            if (opener) opener.setAttribute('aria-expanded', 'false');
        },

        reinitPlugins: function() {
            
            if (typeof $ !== 'undefined') {
                $('.set-bg').each(function() {
                    var bg = $(this).data('setbg');
                    $(this).css('background-image', 'url(' + bg + ')');
                });

                
                if ($.fn.owlCarousel) {
                    $('.owl-carousel').each(function() {
                        $(this).owlCarousel('destroy');
                    });

                    
                    var hero_s = $(".hs-slider");
                    if (hero_s.length) {
                        hero_s.owlCarousel({
                            loop: true,
                            margin: 0,
                            nav: true,
                            items: 1,
                            dots: false,
                            animateOut: 'fadeOut',
                            animateIn: 'fadeIn',
                            navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
                            smartSpeed: 1200,
                            autoHeight: false,
                            autoplay: true
                        });
                    }

                    
                    var ts_slider = $(".ts-slider");
                    if (ts_slider.length) {
                        ts_slider.owlCarousel({
                            loop: true,
                            margin: 0,
                            items: 3,
                            dots: true,
                            dotsEach: 2,
                            smartSpeed: 1200,
                            autoHeight: false,
                            autoplay: true,
                            responsive: {
                                320: { items: 1 },
                                768: { items: 2 },
                                992: { items: 3 }
                            }
                        });
                    }
                }
            }
        }
    };

    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => Router.init());
    } else {
        Router.init();
    }

})();
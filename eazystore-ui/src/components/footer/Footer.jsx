import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
    faFacebook,
    faInstagram,
    faTwitter,
    faYoutube
} from '@fortawesome/free-brands-svg-icons'
import { faEnvelope, faPhone, faMapMarkerAlt } from '@fortawesome/free-solid-svg-icons'
import {NavLink} from "react-router-dom";

export default function Footer() {
    const currentYear = new Date().getFullYear()

    return (
        <footer className="bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300">
            <div className="container mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

                    {/* About Section */}
                    <div className="space-y-4">
                        <h3 className="text-xl font-bold text-primary dark:text-light">Vaishno Mahal</h3>
                        <p className="text-sm">
                            Authentic Indian cuisine with traditional flavors and modern presentation.
                            Family-owned since 1995.
                        </p>
                        <div className="flex space-x-4 pt-2">
                            <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-light transition-colors">
                                <FontAwesomeIcon icon={faFacebook} className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-light transition-colors">
                                <FontAwesomeIcon icon={faInstagram} className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-light transition-colors">
                                <FontAwesomeIcon icon={faTwitter} className="w-5 h-5" />
                            </a>
                            <a href="#" className="text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-light transition-colors">
                                <FontAwesomeIcon icon={faYoutube} className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-primary dark:text-light">Quick Links</h3>
                        <ul className="space-y-2">
                            <li>
                                <NavLink
                                    to="/home"
                                    className="hover:text-primary dark:hover:text-light transition-colors"
                                >
                                    Home
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/menu"
                                    className="hover:text-primary dark:hover:text-light transition-colors"
                                >
                                    Our Menu
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/about"
                                    className="hover:text-primary dark:hover:text-light transition-colors"
                                >
                                    About Us
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/gallery"
                                    className="hover:text-primary dark:hover:text-light transition-colors"
                                >
                                    Gallery
                                </NavLink>
                            </li>
                            <li>
                                <NavLink
                                    to="/contact"
                                    className="hover:text-primary dark:hover:text-light transition-colors"
                                >
                                    Contact
                                </NavLink>
                            </li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-primary dark:text-light">Contact Us</h3>
                        <div className="space-y-3">
                            <div className="flex items-start space-x-3">
                                <FontAwesomeIcon
                                    icon={faMapMarkerAlt}
                                    className="w-4 h-4 mt-1 text-primary dark:text-light"
                                />
                                <span>123 Spice Street, Foodville, NY 10001</span>
                            </div>
                            <div className="flex items-center space-x-3">
                                <FontAwesomeIcon
                                    icon={faPhone}
                                    className="w-4 h-4 text-primary dark:text-light"
                                />
                                <a href="tel:+11234567890" className="hover:text-primary dark:hover:text-light transition-colors">
                                    +1 (123) 456-7890
                                </a>
                            </div>
                            <div className="flex items-center space-x-3">
                                <FontAwesomeIcon
                                    icon={faEnvelope}
                                    className="w-4 h-4 text-primary dark:text-light"
                                />
                                <a href="mailto:info@vaishnomahal.com" className="hover:text-primary dark:hover:text-light transition-colors">
                                    info@vaishnomahal.com
                                </a>
                            </div>
                        </div>
                    </div>

                    {/* Hours */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-primary dark:text-light">Opening Hours</h3>
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between">
                                <span>Monday - Thursday</span>
                                <span>11:00 AM - 10:00 PM</span>
                            </li>
                            <li className="flex justify-between">
                                <span>Friday - Saturday</span>
                                <span>11:00 AM - 11:00 PM</span>
                            </li>
                            <li className="flex justify-between">
                                <span>Sunday</span>
                                <span>12:00 PM - 9:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200 dark:border-gray-700 my-8"></div>

                {/* Copyright */}
                <div className="flex flex-col md:flex-row justify-between items-center text-sm">
                    <p>
                        &copy; {currentYear} Vaishno Mahal. All rights reserved.
                    </p>
                    <div className="flex space-x-4 mt-4 md:mt-0">
                        <a href="#" className="hover:text-primary dark:hover:text-light transition-colors">
                            Privacy Policy
                        </a>
                        <a href="#" className="hover:text-primary dark:hover:text-light transition-colors">
                            Terms of Service
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    )
}
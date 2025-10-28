import React from 'react'
import { Link } from 'react-router-dom'
import { Leaf, Mail, Phone, MapPin } from 'lucide-react'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <Leaf size={18} className="text-white" />
              </div>
              <span className="text-xl font-bold">AgriLearn</span>
            </Link>
            <p className="text-gray-300 mb-4 max-w-md">
              Empowering farmers and agriculture enthusiasts with modern farming techniques, 
              sustainable practices, and expert-led courses to transform agricultural education.
            </p>
            <div className="flex items-center space-x-4 text-gray-300">
              <div className="flex items-center space-x-1">
                <Phone size={16} />
                <span>(+250)782 029 528</span>
              </div>
              <div className="flex items-center space-x-1">
                <Mail size={16} />
                <span>support@agrilearn.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/courses" className="text-gray-300 hover:text-white transition-colors">All Courses</Link></li>
              <li><Link to="/resources" className="text-gray-300 hover:text-white transition-colors">Resources</Link></li>
              <li><Link to="/instructor" className="text-gray-300 hover:text-white transition-colors">Become Instructor</Link></li>
              <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors">About Us</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              <li><Link to="/courses?category=Crop+Production" className="text-gray-300 hover:text-white transition-colors">Crop Production</Link></li>
              <li><Link to="/courses?category=Organic+Farming" className="text-gray-300 hover:text-white transition-colors">Organic Farming</Link></li>
              <li><Link to="/courses?category=Soil+Management" className="text-gray-300 hover:text-white transition-colors">Soil Management</Link></li>
              <li><Link to="/courses?category=Livestock" className="text-gray-300 hover:text-white transition-colors">Livestock Management</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            © 2024 AgriLearn. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-300 hover:text-white text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-gray-300 hover:text-white text-sm transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
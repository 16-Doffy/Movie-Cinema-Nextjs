import React from 'react';

export default function Contact() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Contact Us</h1>
      
      <div className="max-w-4xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Information */}
          <div className="space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Get in Touch</h2>
              <p style={{color: '#ba929d'}} className="mb-4">
                We'd love to hear from you! Whether you have questions about our movies, 
                need assistance with booking, or want to provide feedback, we're here to help.
              </p>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">Cinema Information</h3>
              <div className="space-y-2" style={{color: '#ba929d'}}>
                <p><strong>Address:</strong> 123 Cinema Street, Movie District, City 12345</p>
                <p><strong>Phone:</strong> (555) 123-4567</p>
                <p><strong>Email:</strong> info@tixcine.com</p>
                <p><strong>Hours:</strong> Daily 10:00 AM - 11:00 PM</p>
              </div>
            </section>

            <section>
              <h3 className="text-xl font-semibold mb-3">Customer Service</h3>
              <div className="space-y-2" style={{color: '#ba929d'}}>
                <p><strong>Booking Support:</strong> (555) 123-4568</p>
                <p><strong>Technical Support:</strong> support@tixcine.com</p>
                <p><strong>Group Bookings:</strong> groups@tixcine.com</p>
              </div>
            </section>
          </div>

          {/* Contact Form */}
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">Send us a Message</h3>
            <form className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-black"
                  placeholder="Your full name"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-black"
                  placeholder="your.email@example.com"
                />
              </div>
              
              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-black"
                  placeholder="What is this about?"
                />
              </div>
              
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-black"
                  placeholder="Tell us how we can help you..."
                ></textarea>
              </div>
              
              <button
                type="submit"
                className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary/90 transition-colors duration-300 font-medium"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>

        {/* Additional Information */}
        <div className="mt-12 text-center">
          <h3 className="text-xl font-semibold mb-4">Follow Us</h3>
          <p style={{color: '#ba929d'}} className="mb-4">
            Stay connected with us on social media for the latest movie updates, 
            special offers, and behind-the-scenes content.
          </p>
          <div className="flex justify-center space-x-4">
            <a href="#" className="text-primary hover:text-primary/80 transition-colors">
              Facebook
            </a>
            <a href="#" className="text-primary hover:text-primary/80 transition-colors">
              Twitter
            </a>
            <a href="#" className="text-primary hover:text-primary/80 transition-colors">
              Instagram
            </a>
            <a href="#" className="text-primary hover:text-primary/80 transition-colors">
              YouTube
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
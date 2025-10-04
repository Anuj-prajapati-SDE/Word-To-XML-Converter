import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FileText, 
  Zap, 
  Shield, 
  Download, 
  CheckCircle, 
  ArrowRight,
  Upload,
  Settings,
  Eye
} from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: <Upload className="h-8 w-8" />,
      title: "Drag & Drop Upload",
      description: "Simply drag your Word documents into our modern upload interface for instant processing."
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: "Lightning Fast",
      description: "Convert documents in seconds with our optimized Mammoth.js engine and efficient processing."
    },
    {
      icon: <Settings className="h-8 w-8" />,
      title: "Structured Output",
      description: "Get properly formatted XML with headings, paragraphs, lists, tables, and metadata preserved."
    },
    {
      icon: <Eye className="h-8 w-8" />,
      title: "Preview & Download",
      description: "Preview your XML in the browser or download as a file. Multiple format options available."
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Secure & Private",
      description: "Your documents are processed securely and automatically deleted after conversion."
    },
    {
      icon: <Download className="h-8 w-8" />,
      title: "Conversion History",
      description: "Track all your conversions with timestamps, metadata, and easy re-download options."
    }
  ];

  const steps = [
    {
      step: "01",
      title: "Upload Document",
      description: "Select or drag your .docx file into our secure upload area"
    },
    {
      step: "02", 
      title: "Process & Convert",
      description: "Our engine extracts content and creates structured XML automatically"
    },
    {
      step: "03",
      title: "Download Result",
      description: "Preview your XML and download the converted file instantly"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 pt-20 pb-32 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                Convert Word to{' '}
                <span className="text-gradient">XML</span>
                <br />
                in Seconds
              </h1>
              <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
                Transform your Microsoft Word documents into structured XML format with our 
                modern, fast, and secure conversion tool. Perfect for developers, content creators, 
                and businesses.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/convert"
                  className="btn-primary text-lg px-8 py-3 inline-flex items-center justify-center"
                >
                  Start Converting
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/dashboard"
                  className="btn-outline text-lg px-8 py-3 inline-flex items-center justify-center"
                >
                  View Dashboard
                </Link>
              </div>
            </motion.div>
            
            {/* Hero Image/Demo */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-16"
            >
              <div className="relative max-w-4xl mx-auto">
                <div className="bg-white rounded-2xl shadow-2xl p-8 border">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    </div>
                    <div className="text-sm text-gray-500">wordxml.com</div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-primary-600">Input: Word Document</h3>
                      <div className="bg-gray-50 p-4 rounded-lg text-sm">
                        <div className="font-medium mb-2">📄 document.docx</div>
                        <div className="text-gray-600">
                          # Heading 1<br/>
                          This is a paragraph...<br/>
                          • List item 1<br/>
                          • List item 2
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-success-600">Output: Structured XML</h3>
                      <div className="bg-gray-50 p-4 rounded-lg text-sm">
                        <div className="font-medium mb-2">📋 document.xml</div>
                        <div className="text-gray-600 font-mono">
                          &lt;document&gt;<br/>
                          &nbsp;&nbsp;&lt;heading level="1"&gt;...<br/>
                          &nbsp;&nbsp;&lt;paragraph&gt;...<br/>
                          &nbsp;&nbsp;&lt;list&gt;...
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Converter?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Built with modern technology and designed for developers who need reliable, 
              fast, and accurate document conversion.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="card p-6 hover:shadow-lg transition-shadow duration-300"
              >
                <div className="text-primary-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple, fast, and reliable conversion in just three steps.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="relative mb-6">
                  <div className="bg-gradient-primary text-white text-2xl font-bold w-16 h-16 rounded-full flex items-center justify-center mx-auto">
                    {step.step}
                  </div>
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gray-300 transform -translate-y-0.5"></div>
                  )}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-gray-600">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Convert Your Documents?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Join thousands of developers and content creators who trust our platform 
              for reliable Word to XML conversion.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/convert"
                className="bg-white text-primary-600 hover:bg-gray-100 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center justify-center"
              >
                Start Converting Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/dashboard"
                className="border border-white text-white hover:bg-white hover:text-primary-600 font-medium py-3 px-8 rounded-lg transition-colors duration-200 inline-flex items-center justify-center"
              >
                View Dashboard
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
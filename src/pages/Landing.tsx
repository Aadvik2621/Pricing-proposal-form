import { motion } from "framer-motion";
import { FileText, Settings, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium">
            <Sparkles className="w-4 h-4" />
            <span>Modern Proposal Management</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-primary bg-clip-text text-transparent">
            Proposal Form System
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
            Streamline your proposal creation process with automated calculations,
            Google Sheets integration, and beautiful PDF exports.
          </p>

          {/* CTA Cards */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              whileHover={{ scale: 1.02 }}
              className="bg-card rounded-2xl p-8 shadow-card hover:shadow-elevated transition-all border border-border"
            >
              <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Access Proposal Form</h2>
              <p className="text-muted-foreground mb-6">
                Create and submit new proposals with our intelligent form system
              </p>
              <Button
                onClick={() => navigate("/proposal")}
                className="w-full bg-gradient-primary hover:opacity-90 transition-opacity"
                size="lg"
              >
                Create Proposal
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              whileHover={{ scale: 1.02 }}
              className="bg-card rounded-2xl p-8 shadow-card hover:shadow-elevated transition-all border border-border"
            >
              <div className="w-16 h-16 rounded-xl bg-gradient-primary flex items-center justify-center mx-auto mb-6">
                <Settings className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Admin Panel</h2>
              <p className="text-muted-foreground mb-6">
                Configure costs, manage access, and view submissions
              </p>
              <Button
                onClick={() => navigate("/admin")}
                variant="outline"
                className="w-full border-2 hover:bg-secondary"
                size="lg"
              >
                Admin Access
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-24"
        >
          <h3 className="text-3xl font-bold text-center mb-12">Key Features</h3>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                title: "Smart Calculations",
                description: "Automatic revenue calculations based on vehicle types, experience levels, and usage",
              },
              {
                title: "Google Sheets",
                description: "Seamless integration with Google Sheets for instant data storage",
              },
              {
                title: "PDF Export",
                description: "Generate professional PDF proposals with a single click",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="bg-card rounded-xl p-6 shadow-card border border-border"
              >
                <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Landing;

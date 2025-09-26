
import React from 'react';

const ApplicationCard: React.FC<{ title: string; description: string; children: React.ReactNode }> = ({ title, description, children }) => (
    <div className="bg-black/20 backdrop-blur-xl border border-white/20 rounded-xl p-6 shadow-lg transition-all duration-300 hover:border-white/40 hover:shadow-cyan-500/10">
        <div className="flex items-center space-x-4 mb-4">
            <div className="bg-cyan-500/20 p-3 rounded-lg text-cyan-400">
                {children}
            </div>
            <h3 className="text-2xl font-bold text-white">{title}</h3>
        </div>
        <p className="text-gray-300">{description}</p>
    </div>
);

const AppIcon: React.FC<{ path: string }> = ({ path }) => (
    <svg className="w-8 h-8" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
)

export const ApplicationsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-8">
        <div className="bg-black/20 backdrop-blur-xl border border-white/20 shadow-lg rounded-2xl p-6 mb-6">
            <h2 className="text-3xl font-bold mb-2 text-white">Real-World Applications of Computer Vision</h2>
            <p className="text-gray-300">Computer Vision is not just a theoretical field; it's a transformative technology that powers numerous applications we use every day. Here are some of the most impactful areas.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ApplicationCard 
                title="Autonomous Vehicles"
                description="Self-driving cars use a sophisticated suite of CV techniques, including real-time object detection and segmentation, to perceive their environment. They identify pedestrians, other vehicles, traffic signs, and lane markings to navigate safely.">
                <AppIcon path="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zM1 1h4l2.76 12.44M7 13h10l4-8H5.21" />
            </ApplicationCard>
            <ApplicationCard 
                title="Surveillance Systems"
                description="Beyond passive recording, modern surveillance leverages CV for proactive security and operational efficiency. AI-powered systems can perform real-time threat detection by identifying unauthorized intrusions or flagging unusual crowd behavior. They enable advanced forensic analysis by allowing operators to search for specific objects, people, or events across vast amounts of footage, drastically reducing investigation time. This technology is crucial for public safety, retail analytics, and securing critical infrastructure.">
                <AppIcon path="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </ApplicationCard>
            <ApplicationCard 
                title="Augmented & Virtual Reality"
                description="AR and VR systems rely heavily on CV to understand the user's environment. They use techniques like SLAM (Simultaneous Localization and Mapping) to map a room and track the user's position, allowing digital objects to be convincingly placed and interacted with in the real or a virtual world.">
                <AppIcon path="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m-3.935 4.935a9 9 0 010 8.13m0-8.13a9 9 0 000 8.13" />
            </ApplicationCard>
        </div>
    </div>
  );
};

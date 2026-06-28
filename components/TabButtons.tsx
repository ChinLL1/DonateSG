"use client";

import { Plus, Search, Package, LucideIcon } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  icon?: LucideIcon;
}

interface Props {
  tabs: Tab[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  color?: "blue" | "purple";
}

export default function TabButtons({ tabs, activeTab, onTabChange, color = "blue" }: Props) {
  const activeColorClass = color === "purple" 
    ? "bg-purple-600 text-white shadow-md transform scale-105"
    : "bg-blue-600 text-white shadow-md transform scale-105";

  return (
    <div className="flex justify-center mb-12 px-2">
      <div className="inline-flex flex-wrap justify-center gap-2 bg-gray-100 p-1.5 rounded-2xl shadow-sm max-w-full">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-200 text-sm sm:text-base ${
                activeTab === tab.id
                  ? activeColorClass
                  : "text-gray-700 hover:bg-gray-200 hover:text-gray-900"
              }`}
              onClick={() => onTabChange(tab.id)}
            >
              {Icon && <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

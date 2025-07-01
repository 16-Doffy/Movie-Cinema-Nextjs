import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  ChevronDown, 
  ChevronUp, 
  X, 
  Search,
  Check
} from "lucide-react";

export interface SelectOption {
  id: number;
  label: string;
  sublabel?: string;
}

interface SearchableMultiSelectProps {
  options: SelectOption[];
  selectedIds: number[];
  onSelectionChange: (selectedIds: number[]) => void;
  placeholder?: string;
  label?: string;
  maxHeight?: string;
  disabled?: boolean;
  searchPlaceholder?: string;
}

export function SearchableMultiSelect({
  options,
  selectedIds,
  onSelectionChange,
  placeholder = "Select items...",
  label,
  maxHeight = "max-h-60",
  disabled = false,
  searchPlaceholder = "Search...",
}: SearchableMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Filter options based on search term
  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (option.sublabel && option.sublabel.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Get selected options for display
  const selectedOptions = options.filter(option => selectedIds.includes(option.id));

  const handleToggleOption = (optionId: number) => {
    const isSelected = selectedIds.includes(optionId);
    if (isSelected) {
      onSelectionChange(selectedIds.filter(id => id !== optionId));
    } else {
      onSelectionChange([...selectedIds, optionId]);
    }
  };

  const handleRemoveSelected = (optionId: number) => {
    onSelectionChange(selectedIds.filter(id => id !== optionId));
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {label && (
        <label className="block text-sm font-medium text-gray-300 mb-2">
          {label}
        </label>
      )}
      
      {/* Trigger Button */}
      <Button
        type="button"
        variant="outline"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full justify-between bg-gray-700/40 border-gray-600/50 text-white hover:bg-gray-700/60 hover:border-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 min-h-[44px] py-2"
      >
        <div className="flex items-center gap-2 flex-1 text-left">
          {selectedOptions.length === 0 ? (
            <span className="text-gray-400">{placeholder}</span>
          ) : (
            <div className="flex flex-wrap gap-1">
              {selectedOptions.slice(0, 2).map((option) => (
                <Badge
                  key={option.id}
                  className="bg-blue-600/20 text-blue-300 border-blue-500/30 hover:bg-blue-600/30 text-xs"
                >
                  {option.label}
                </Badge>
              ))}
              {selectedOptions.length > 2 && (
                <Badge className="bg-gray-600/20 text-gray-300 border-gray-500/30 text-xs">
                  +{selectedOptions.length - 2} more
                </Badge>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {selectedOptions.length > 0 && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                handleClearAll();
              }}
              className="h-5 w-5 p-0 text-gray-400 hover:text-gray-200 cursor-pointer rounded flex items-center justify-center transition-colors duration-200"
            >
              <X className="h-3 w-3" />
            </div>
          )}
          {isOpen ? (
            <ChevronUp className="h-4 w-4 text-gray-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-gray-400" />
          )}
        </div>
      </Button>

      {/* Dropdown */}
      {isOpen && (
        <Card className="absolute top-full left-0 right-0 z-50 mt-1 bg-gray-800/95 border-gray-700/50 backdrop-blur-sm shadow-xl shadow-black/20 overflow-hidden">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-700/50">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-gray-700/50 border-gray-600/50 text-white placeholder-gray-400 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Options List */}
          <div className={`${maxHeight} overflow-y-auto`} style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#4B5563 #1F2937'
          }}>
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-gray-400">
                {searchTerm ? "No results found" : "No options available"}
              </div>
            ) : (
              <div className="p-1">
                {filteredOptions.map((option) => {
                  const isSelected = selectedIds.includes(option.id);
                  return (
                    <div
                      key={option.id}
                      onClick={() => handleToggleOption(option.id)}
                      className="flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-700/50 group"
                    >
                      <div className={`
                        w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200
                        ${isSelected 
                          ? 'bg-blue-600 border-blue-600' 
                          : 'border-gray-500 group-hover:border-gray-400'
                        }
                      `}>
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-medium truncate">
                          {option.label}
                        </div>
                        {option.sublabel && (
                          <div className="text-gray-400 text-sm truncate">
                            {option.sublabel}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer with selection count */}
          {selectedOptions.length > 0 && (
            <div className="border-t border-gray-700/50 p-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">
                  {selectedOptions.length} item{selectedOptions.length !== 1 ? 's' : ''} selected
                </span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-blue-400 hover:text-blue-300 hover:bg-blue-600/20 px-2 py-1 h-auto rounded text-sm font-medium transition-colors duration-200"
                >
                  Clear all
                </button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
} 
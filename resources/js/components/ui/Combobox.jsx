import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown, Check, Loader2, X } from 'lucide-react';

/**
 * Dark glass Combobox — searchable single-select dropdown.
 * Dropdown: bg-[#0f172a]/90, text-white, hover:bg-white/10
 */
export default function Combobox({
    value,
    onChange,
    onSearch,
    options = [],
    isLoading = false,
    placeholder = "Select option...",
    emptyMessage = "No results found.",
    allowCustom = true,
    className = "",
    label = ""
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState(value || '');
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const dropdownRef = useRef(null);

    useEffect(() => {
        // If value is an object with a name, display the name. Otherwise display the value directly.
        setSearchQuery(typeof value === 'object' && value !== null ? value.name : (value || ''));
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (onSearch) onSearch(query);
        if (!isOpen) setIsOpen(true);
        if (allowCustom) onChange(query);
        setHighlightIndex(-1);
    };

    const handleSelect = (option) => {
        // Option is the full object from the API {id, name}
        onChange(option);
        const displayVal = typeof option === 'string' ? option : option.name;
        setSearchQuery(displayVal);
        setIsOpen(false);
    };

    const handleKeyDown = (e) => {
        if (!isOpen) return;
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIndex(prev => (prev < options.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIndex(prev => (prev > 0 ? prev - 1 : options.length - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightIndex >= 0 && options[highlightIndex]) {
                handleSelect(options[highlightIndex]);
            } else {
                setIsOpen(false);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    const inputCls = 'w-full pr-10 h-11 bg-white/5 border border-white/10 text-white rounded-xl placeholder-white/30 px-3 text-sm focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 focus:shadow-[0_0_12px_rgba(99,102,241,0.15)] outline-none transition-all';

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            {label && <label className="block text-sm font-medium text-white/70 mb-1.5">{label}</label>}
            <div className="relative">
                <input
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className={inputCls}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
                    {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-indigo-400/60" />
                    ) : (
                        <ChevronDown
                            className={`h-4 w-4 text-white/30 transition-transform cursor-pointer hover:text-white/50 ${isOpen ? 'rotate-180' : ''}`}
                            onClick={() => setIsOpen(!isOpen)}
                        />
                    )}
                </div>
            </div>

            {isOpen && (
                <div className="absolute z-[100] w-full mt-1.5 bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.5)] max-h-60 overflow-hidden flex flex-col">
                    <div className="overflow-y-auto overflow-x-hidden py-1">
                        {options.length === 0 && !isLoading ? (
                            <div className="px-4 py-3 text-sm text-white/40 text-center">
                                {emptyMessage}
                                {allowCustom && searchQuery && (
                                    <div
                                        onClick={() => setIsOpen(false)}
                                        className="mt-2 text-indigo-400 font-medium cursor-pointer hover:text-indigo-300 transition-colors"
                                    >
                                        Use "{searchQuery}"
                                    </div>
                                )}
                            </div>
                        ) : (
                            options.map((option, index) => {
                                const name = typeof option === 'string' ? option : option.name;
                                const isSelected = value === name;
                                return (
                                    <button
                                        key={index}
                                        type="button"
                                        onClick={() => handleSelect(option)}
                                        onMouseEnter={() => setHighlightIndex(index)}
                                        className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${index === highlightIndex
                                            ? 'bg-white/10 text-white'
                                            : isSelected
                                                ? 'bg-indigo-500/15 text-indigo-400'
                                                : 'text-white/60 hover:bg-white/10 hover:text-white'
                                            }`}
                                    >
                                        <span className="truncate mr-2">{name}</span>
                                        {isSelected && <Check className="h-4 w-4 flex-shrink-0 text-indigo-400" />}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Dark glass MultiCombobox — searchable multi-select with tag chips.
 * Dropdown: bg-[#0f172a]/90, text-white, hover:bg-white/10
 */
export function MultiCombobox({
    selectedItems = [],
    onAdd,
    onRemove,
    onSearch,
    options = [],
    isLoading = false,
    placeholder = "Add skill...",
    label = ""
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearchChange = (e) => {
        const query = e.target.value;
        setSearchQuery(query);
        if (onSearch) onSearch(query);
        if (!isOpen) setIsOpen(true);
        setHighlightIndex(-1);
    };

    const handleSelect = (option) => {
        // Check by ID if dealing with objects, otherwise fall back to string comparison
        const isExists = selectedItems.some(item =>
            (typeof item === 'object' && typeof option === 'object' && item.id === option.id) ||
            item === option ||
            (typeof item === 'object' && item.name === option) ||
            (typeof option === 'object' && option.name === item)
        );

        if (!isExists) {
            onAdd(option);
        }
        setSearchQuery('');
        setIsOpen(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (isOpen && highlightIndex >= 0 && options[highlightIndex]) {
                handleSelect(options[highlightIndex]);
            } else if (searchQuery.trim()) {
                handleSelect(searchQuery.trim());
            }
        } else if (e.key === 'ArrowDown' && isOpen) {
            e.preventDefault();
            setHighlightIndex(prev => (prev < options.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp' && isOpen) {
            e.preventDefault();
            setHighlightIndex(prev => (prev > 0 ? prev - 1 : options.length - 1));
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    const inputCls = 'w-full pr-10 h-11 bg-white/5 border border-white/10 text-white rounded-xl placeholder-white/30 px-3 text-sm focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 focus:shadow-[0_0_12px_rgba(99,102,241,0.15)] outline-none transition-all';

    return (
        <div className="space-y-3" ref={dropdownRef}>
            {label && <label className="block text-sm font-medium text-white/70">{label}</label>}

            {/* Selected tags */}
            <div className="flex flex-wrap gap-2 min-h-[10px]">
                {selectedItems.map((item, i) => {
                    const displayName = typeof item === 'object' && item !== null ? item.name : item;
                    return (
                        <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 animate-in fade-in zoom-in duration-200">
                            {displayName}
                            <button
                                type="button"
                                onClick={() => onRemove(i)}
                                className="text-white/30 hover:text-red-400 transition-colors"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </span>
                    );
                })}
                {selectedItems.length === 0 && (
                    <span className="text-xs text-white/20 italic py-1.5">No skills added yet</span>
                )}
            </div>

            {/* Input + dropdown */}
            <div className="relative">
                <div className="relative">
                    <input
                        value={searchQuery}
                        onChange={handleSearchChange}
                        onFocus={() => setIsOpen(true)}
                        onKeyDown={handleKeyDown}
                        placeholder={placeholder}
                        className={inputCls}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        {isLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin text-indigo-400/60" />
                        ) : (
                            <Search className="h-4 w-4 text-white/20" />
                        )}
                    </div>
                </div>

                {isOpen && (
                    <div className="absolute z-[100] w-full mt-1.5 bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 rounded-xl shadow-[0_8px_30px_rgba(0,0,0,0.5)] max-h-60 overflow-hidden flex flex-col">
                        <div className="overflow-y-auto overflow-x-hidden py-1">
                            {options.length === 0 && !isLoading ? (
                                <div className="px-4 py-3 text-sm text-white/40 text-center">
                                    {searchQuery ? (
                                        <>
                                            No results found.
                                            <div
                                                onClick={() => handleSelect(searchQuery)}
                                                className="mt-2 text-indigo-400 font-medium cursor-pointer hover:text-indigo-300 transition-colors"
                                            >
                                                Add "{searchQuery}"
                                            </div>
                                        </>
                                    ) : (
                                        <span className="text-white/20">Type to search...</span>
                                    )}
                                </div>
                            ) : (
                                options.map((option, index) => {
                                    const name = typeof option === 'string' ? option : option.name;
                                    const isSelected = selectedItems.some(item =>
                                        (typeof item === 'object' && typeof option === 'object' && item.id === option.id) ||
                                        item === name ||
                                        (typeof item === 'object' && item.name === name)
                                    );

                                    return (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => handleSelect(option)}
                                            onMouseEnter={() => setHighlightIndex(index)}
                                            disabled={isSelected}
                                            className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${isSelected
                                                ? 'opacity-40 cursor-not-allowed text-white/30'
                                                : index === highlightIndex
                                                    ? 'bg-white/10 text-white'
                                                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                                                }`}
                                        >
                                            <span className="truncate mr-2">{name}</span>
                                            {isSelected && <Check className="h-4 w-4 text-indigo-400 flex-shrink-0" />}
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

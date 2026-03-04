import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

/**
 * SkillAutocomplete — fetches suggestions from /api/skills as the user types.
 *
 * Props:
 *   value        — controlled input value
 *   onChange      — (string) called when input text changes
 *   onSelect      — (string) called when a suggestion is clicked / Enter pressed
 *   placeholder   — input placeholder
 *   className     — extra classes for the input
 *   apiUrl        — optional override (default: /api/skills)
 */
export default function SkillAutocomplete({
    value,
    onChange,
    onSelect,
    placeholder = 'Add a skill...',
    className = '',
    apiUrl = '/api/skills',
}) {
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const wrapperRef = useRef(null);
    const debounceRef = useRef(null);

    // Fetch suggestions when value changes
    useEffect(() => {
        if (!value || value.trim().length < 1) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }

        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(async () => {
            try {
                const resp = await axios.get(`${apiUrl}?q=${encodeURIComponent(value.trim())}`);
                const data = Array.isArray(resp.data) ? resp.data : [];
                setSuggestions(data);
                setShowSuggestions(data.length > 0);
                setHighlightIndex(-1);
            } catch {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        }, 200);

        return () => clearTimeout(debounceRef.current);
    }, [value, apiUrl]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e) => {
        if (!showSuggestions) {
            if (e.key === 'Enter') {
                e.preventDefault();
                onSelect?.(value);
            }
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setHighlightIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setHighlightIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (highlightIndex >= 0 && suggestions[highlightIndex]) {
                onSelect?.(suggestions[highlightIndex]);
                setShowSuggestions(false);
            } else {
                onSelect?.(value);
                setShowSuggestions(false);
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    return (
        <div ref={wrapperRef} className="relative flex-1">
            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={handleKeyDown}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder={placeholder}
                className={className}
            />
            {showSuggestions && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl bg-[#0f172a]/90 backdrop-blur-xl border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
                    {suggestions.map((item, i) => (
                        <button
                            key={i}
                            type="button"
                            className={`w-full text-left px-3 py-2 text-sm transition-colors ${i === highlightIndex
                                    ? 'bg-white/10 text-white'
                                    : 'text-white/60 hover:bg-white/10 hover:text-white'
                                }`}
                            onMouseEnter={() => setHighlightIndex(i)}
                            onClick={() => {
                                onSelect?.(item);
                                setShowSuggestions(false);
                            }}
                        >
                            {item}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

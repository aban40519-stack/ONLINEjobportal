import { useState } from 'react'
import PropTypes from 'prop-types'

const SearchBar = (props) => {
    const [searchTerm, setSearchTerm] = useState("")
    const [suggestions, setSuggestions] = useState([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [searchHistory, setSearchHistory] = useState(JSON.parse(localStorage.getItem('searchHistory') || '[]'))
    const [jobCriteria, setJobCriteria] = useState({
        title: "",
        post: "",
        experience: "",
        type: ""
    })

    // jobTitles can be passed from parent (Home) to provide autocomplete suggestions.
    // Fallback to an empty array if not provided.
    const jobTitles = props.jobTitles || []

    const handleSearchChange = (e) => {
        const value = e.target.value
        setSearchTerm(value)

        if (value.trim().length > 0) {
            const filtered = jobTitles.filter(title =>
                title.toLowerCase().includes(value.toLowerCase())
            )
            setSuggestions(filtered.slice(0, 8))
            setShowSuggestions(true)
        } else {
            setSuggestions([])
            setShowSuggestions(false)
        }
    }

    const handleSuggestionClick = (suggestion) => {
        setSearchTerm(suggestion)
        setJobCriteria(prev => ({ ...prev, title: suggestion }))
        setShowSuggestions(false)
        addToSearchHistory(suggestion)
    }

    const addToSearchHistory = (term) => {
        const updated = [term, ...searchHistory.filter(item => item !== term)].slice(0, 5)
        setSearchHistory(updated)
        localStorage.setItem('searchHistory', JSON.stringify(updated))
    }

    const search = async () => {
        if (searchTerm.trim()) {
            setJobCriteria(prev => ({ ...prev, title: searchTerm }))
            addToSearchHistory(searchTerm)
        }
        await props.fetchJobsCustom({...jobCriteria, title: searchTerm})
        setShowSuggestions(false)
    }

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            search()
        }
    }



    return (
        <div className='my-8'>
            {/* Main Search Bar */}
            <div className='bg-gradient-to-r from-slate-800 to-slate-700 rounded-lg p-4 sm:p-6 border border-purple-600/50 shadow-xl max-w-4xl mx-auto'>
                <div className='flex flex-col gap-4'>
                    {/* Search Input */}
                    <div className='relative'>
                        <div className='flex gap-2'>
                            <div className='flex-1 relative'>
                                <input
                                    type='text'
                                    placeholder='Search jobs by title, company, or skills...'
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                    onFocus={() => searchTerm && setShowSuggestions(true)}
                                    onKeyPress={handleKeyPress}
                                    className='w-full px-4 py-3 bg-slate-700 text-white border border-slate-600 rounded-lg focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition'
                                />
                                {searchTerm && (
                                    <button
                                        onClick={() => setSearchTerm("")}
                                        className='absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition'
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            <button
                                onClick={search}
                                className='px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white font-semibold rounded-lg transition-all shadow-lg'
                            >
                                🔍 Search
                            </button>
                        </div>

                        {/* Autocomplete Suggestions */}
                        {showSuggestions && suggestions.length > 0 && (
                            <div className='absolute top-full left-0 right-0 mt-2 bg-slate-700 border border-slate-600 rounded-lg shadow-xl z-20 max-h-64 overflow-y-auto'>
                                {suggestions.map((suggestion, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => handleSuggestionClick(suggestion)}
                                        className='px-4 py-2 hover:bg-slate-600 cursor-pointer text-gray-200 border-b border-slate-600 last:border-b-0 transition'
                                    >
                                        <div className='flex items-center gap-2'>
                                            <span>💼</span>
                                            <span>{suggestion}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Search History */}
                        {!searchTerm && searchHistory.length > 0 && showSuggestions === false && (
                            <div className='mt-2 flex flex-wrap gap-2'>
                                <span className='text-xs text-gray-400 w-full'>Recent Searches:</span>
                                {searchHistory.map((history, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSuggestionClick(history)}
                                        className='px-3 py-1 bg-slate-600 hover:bg-slate-500 text-gray-300 text-sm rounded-full transition'
                                    >
                                        {history}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

SearchBar.propTypes = {
    fetchJobsCustom: PropTypes.func.isRequired,
    jobTitles: PropTypes.array,
}

SearchBar.defaultProps = {
    jobTitles: []
}

export default SearchBar
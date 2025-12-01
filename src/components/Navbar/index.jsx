
function Navbar() {

  return (
    <div className='h-20 flex items-center justify-between w-full text-white px-4 sm:px-6 lg:px-8'>
      <div className='text-2xl font-bold'>JOBPORTALHUB</div>

      {/* Placeholder right-side for future responsive controls (profile, actions) */}
      <div className='flex items-center gap-3'>
        <button className='hidden sm:inline-block bg-indigo-500/20 px-3 py-1 rounded text-sm'>Dashboard</button>
      </div>
    </div>
  )
}

export default Navbar
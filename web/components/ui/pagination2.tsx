import React from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'

const Pagination2 = ({
  totalItems,
  itemsPerPage,
  currentPage,
  onPageChange,
}: {
  totalItems: number
  itemsPerPage: number
  currentPage: number
  onPageChange: (page: number) => void
}) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage)
  const maxPagesToShow = 5 // Show only 5 pages at a time

  // Helper to render page numbers
  const getPageNumbers = () => {
    const pages = []
    const startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2))
    const endPage = Math.min(totalPages, startPage + maxPagesToShow - 1)

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    return pages
  }

  // Ellipsis logic
  const showStartEllipsis = currentPage > maxPagesToShow
  const showEndEllipsis =
    totalPages > currentPage + Math.floor(maxPagesToShow / 2)

  return (
    <div className="flex justify-center items-center space-x-2 mt-4">
      {/* Previous Button */}
      <button
        className={`px-3 py-1 border rounded-full focus:outline-none transition-colors ${
          currentPage === 1
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-black hover:bg-blue-100'
        }`}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous Page"
      >
        <FiChevronLeft />
      </button>

      {/* First Page */}
      {currentPage > maxPagesToShow && (
        <>
          <button
            className={`px-3 py-1 border rounded-full focus:outline-none transition-colors ${
              currentPage === 1
                ? 'bg-primary text-white'
                : 'text-black hover:bg-blue-100'
            }`}
            onClick={() => onPageChange(1)}
            aria-label="Page 1"
          >
            1
          </button>
          {showStartEllipsis && <span className="px-2">...</span>}
        </>
      )}

      {/* Page Numbers */}
      {getPageNumbers().map((page) => (
        <button
          key={page}
          className={`px-3 py-1 border rounded-full focus:outline-none transition-colors ${
            page === currentPage
              ? 'bg-primary text-white'
              : 'text-black hover:bg-blue-100'
          }`}
          onClick={() => onPageChange(page)}
          aria-label={`Page ${page}`}
        >
          {page}
        </button>
      ))}

      {/* Last Page */}
      {showEndEllipsis && <span className="px-2">...</span>}
      {currentPage < totalPages - Math.floor(maxPagesToShow / 2) && (
        <button
          className={`px-3 py-1 border rounded-full focus:outline-none transition-colors ${
            currentPage === totalPages
              ? 'bg-primary text-white'
              : 'text-black hover:bg-blue-100'
          }`}
          onClick={() => onPageChange(totalPages)}
          aria-label={`Page ${totalPages}`}
        >
          {totalPages}
        </button>
      )}

      {/* Next Button */}
      <button
        className={`px-3 py-1 border rounded-full focus:outline-none transition-colors ${
          currentPage === totalPages
            ? 'text-gray-400 cursor-not-allowed'
            : 'text-black hover:bg-blue-100'
        }`}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next Page"
      >
        <FiChevronRight />
      </button>
    </div>
  )
}

export default Pagination2

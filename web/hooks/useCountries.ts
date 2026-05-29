import { useQuery } from '@tanstack/react-query'

interface Country {
  name: {
    common: string
  }
}

const useCountry = () => {
  const getAllCountries = useQuery({
    queryKey: ['allCountries'],
    queryFn: async () => {
      const response = await fetch('https://restcountries.com/v3.1/all')
      if (!response.ok) {
        throw new Error('Network response was not ok')
      }
      const data: Country[] = await response.json()
      return data
    },
    select(data) {
      return data.map((country: Country) => country.name.common).sort()
    },
  })

  return { getAllCountries }
}

export default useCountry

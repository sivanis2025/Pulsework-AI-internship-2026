import React from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Home from '../pages/Home'

test('should render the PulseWorks AI home page', () => {
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  )

  expect(document.body).not.toBeEmptyDOMElement()
})

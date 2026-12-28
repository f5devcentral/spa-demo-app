interface Product {
  id: string
  name: string
}

// The API is stubbed, so these tests need no backend services or database.
describe("Store", () => {
  let cartIds: string[]

  beforeEach(() => {
    cartIds = ["123", "234"]

    cy.fixture("products.json").then((products: Product[]) => {
      const byId = (id?: string) => products.find(product => product.id === id)
      const cart = () => cartIds.map(byId)

      cy.intercept("GET", "/images/*", { statusCode: 204 })
      cy.intercept("GET", "/api/products", products)
      cy.intercept("GET", "/api/products/*", req => {
        req.reply(byId(req.url.split("/").pop()) as Product)
      })
      cy.intercept("GET", "/api/inventory", [{ id: "123", quantity: 7 }])
      cy.intercept("GET", "/api/recommendations/*", [products[1]])
      cy.intercept("GET", "/api/users/12345/cart", req => req.reply(cart())).as("getCart")
      cy.intercept("POST", "/api/users/12345/cart", req => {
        cartIds.push(req.body.productId)
        req.reply(cart())
      }).as("addToCart")
      cy.intercept("DELETE", "/api/users/12345/cart/*", req => {
        const removedId = req.url.split("/").pop()
        cartIds = cartIds.filter(id => id !== removedId)
        req.reply(cart())
      }).as("removeFromCart")
    })
  })

  it("redirects the home page to the product list", () => {
    cy.visit("/")
    cy.location("pathname").should("eq", "/products")
    cy.contains("h1", "BREWZ").should("be.visible")
  })

  it("lists the products", () => {
    cy.visit("/products")
    cy.get(".product-item").should("have.length", 3)
    cy.contains(".product-item", "Test Pale Ale").should("contain", "$10.00")
  })

  it("opens a product's details", () => {
    cy.visit("/products")
    cy.contains(".product-item", "Test Pale Ale").contains("View Details").click()
    cy.location("pathname").should("eq", "/products/123")
    cy.contains("#product-name", "Test Pale Ale")
    cy.contains(".inventory", "7 in stock")
    cy.contains(".recommendations", "Test Stout")
    cy.contains("#add-to-cart", "Item is already in cart")
  })

  it("removes an item from the cart", () => {
    cy.visit("/cart")
    cy.get(".product-container").should("have.length", 2)
    cy.contains("#total-price", "$22.50")
    cy.contains(".product-container", "Test Pale Ale").contains("Remove From Cart").click()
    cy.wait("@removeFromCart")
    cy.get(".product-container").should("have.length", 1).and("contain", "Test Stout")
    cy.contains("#total-price", "$12.50")
  })

  it("adds an item to the cart", () => {
    cy.visit("/products/345")
    // The button shows before the cart loads, so wait to avoid clicking too early.
    cy.wait("@getCart")
    cy.contains("#add-to-cart", "Add to Cart").click()
    cy.wait("@addToCart").its("request.body").should("deep.equal", { productId: "345" })
    cy.contains("#add-to-cart", "Successfully added item to cart!")
    cy.location("pathname").should("eq", "/products")
    cy.get("#shopping-cart").click()
    cy.contains(".product-container", "Test Lager").should("be.visible")
  })

  it("shows the not-found page for an unknown URL", () => {
    cy.visit("/does-not-exist")
    cy.contains("h1", "404: Page Not Found").should("be.visible")
  })
})

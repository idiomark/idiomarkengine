---
title: 'Adapter Request: {PLATFORM_NAME}'
description: 'Request a new platform adapter for Idiomark'
labels: ['adapter-request', 'enhancement']
body:
  - type: markdown
    attributes:
      value: |
        # Adapter Request Template

        Thanks for your interest in expanding the Idiomark ecosystem! Please fill out this form to request a new adapter.

  - type: input
    id: platform_name
    attributes:
      label: Platform Name
      description: The name of the platform (e.g., Reddit, Discord, YouTube)
      placeholder: Reddit
    validations:
      required: true

  - type: input
    id: platform_url
    attributes:
      label: Platform Website
      description: The main website URL for the platform
      placeholder: https://www.reddit.com
    validations:
      required: true

  - type: input
    id: api_docs_url
    attributes:
      label: API Documentation URL
      description: Link to the platform's official API documentation
      placeholder: https://www.reddit.com/dev/api
    validations:
      required: true

  - type: dropdown
    id: priority
    attributes:
      label: Priority Level
      description: How important is this adapter?
      options:
        - P0 - Critical (major platform, lots of users)
        - P1 - High (popular platform, good demand)
        - P2 - Medium (niche platform, some demand)
        - P3 - Low (specialized platform, limited demand)
      default: P2
    validations:
      required: true

  - type: dropdown
    id: auth_type
    attributes:
      label: Authentication Method
      description: What type of authentication does the platform use?
      options:
        - OAuth 2.0
        - API Key
        - Bearer Token
        - None (public scraping)
        - Other (specify below)
      default: OAuth 2.0
    validations:
      required: true

  - type: input
    id: auth_type_other
    attributes:
      label: Other Authentication Type
      description: If you selected "Other", please specify
      placeholder: Custom authentication flow

  - type: textarea
    id: data_sources
    attributes:
      label: Available Data Sources
      description: What types of content can be extracted from this platform? (Check all that apply)
      placeholder: |
        - Posts/tweets/messages
        - Comments/replies
        - Reactions/likes/upvotes
        - User profiles
        - Direct messages (if accessible)
        - Media (images, videos)
        - Other: _______

  - type: input
    id: rate_limit
    attributes:
      label: Rate Limits
      description: What are the platform's rate limits? (If known)
      placeholder: 300 requests per 15 minutes

  - type: textarea
    id: use_cases
    attributes:
      label: Use Cases
      description: Why would this adapter be valuable? What use cases would it enable?
      placeholder: |
        - Many developers have activity on this platform
        - The platform has unique communication patterns
        - Brands use this platform for customer engagement
        - Would enable personality extraction for _______ community

  - type: textarea
    id: challenges
    attributes:
      label: Known Challenges
      description: Are there any known challenges or limitations with implementing this adapter?
      placeholder: |
        - API requires special approval
        - No official public API (would need scraping)
        - Strict rate limits
        - Complex authentication flow
        - Rate limiting is undocumented

  - type: textarea
    id: existing_solutions
    attributes:
      label: Existing Solutions
      description: Are there any existing libraries or clients for this platform's API that we could leverage?
      placeholder: |
        - Node.js library: @platform/api-client
        - Python library: platform-api
        - Rate limiting library: platform-rate-limit

  - type: textarea
    id: example_code
    attributes:
      label: Example API Request
      description: If possible, provide an example API request to fetch user content
      placeholder: |
        GET https://api.example.com/v1/users/{userId}/posts
        Headers:
          Authorization: Bearer {token}
        Response:
        {
          "data": [
            {
              "id": "123",
              "text": "Hello world",
              "created_at": "2026-02-10T00:00:00Z"
            }
          ]
        }

  - type: dropdown
    id: willing_to_contribute
    attributes:
      label: Willing to Contribute?
      description: Are you interested in building this adapter?
      options:
        - Yes, I want to build this adapter
        - Yes, but I need help/guidance
        - No, hoping someone else will build it
        - Maybe, depending on complexity
      default: No, hoping someone else will build it
    validations:
      required: true

  - type: textarea
    id: additional_info
    attributes:
      label: Additional Information
      description: Any other relevant information about this platform or adapter request
      placeholder: Feel free to add anything else we should know!

  - type: checkboxes
    id: checklist
    attributes:
      label: Pre-Submission Checklist
      options:
        - label: I have checked that an adapter for this platform does not already exist
          required: true
        - label: I have searched for existing adapter requests
          required: true
        - label: I understand that this is a request, not a guarantee of implementation
          required: true

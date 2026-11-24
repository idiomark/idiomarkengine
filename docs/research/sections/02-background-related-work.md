# §2 Background and Related Work

This section surveys the research areas underlying Idiomark over Tor: anonymous credentials, privacy networks, private information retrieval, and oblivious RAM. We analyze how each approach addresses privacy and identify critical gaps that motivate our work.

---

## 2.1 Anonymous Credentials

Anonymous credentials allow users to obtain credentials from trusted issuers and present them to verifiers without revealing their identity. The foundational construction is **blind signatures**, introduced by Chaum [Chaum 1982], where a signer can sign a blinded message without seeing its content. The signature can later be verified by anyone, but the signer and verifier cannot link it to the signing event.

Modern anonymous credential systems extend this basic primitive. **Camenisch and Gross [2008]** introduce attribute-based credentials where users can selectively disclose specific attributes (e.g., "age ≥ 18") while keeping other attributes hidden. **Anonymous credential systems** [Camenisch and Lysyanskaya 2007; Camenisch et al. 2001] add features like delegation and encoding.

**Verifiable Oblivious Pseudorandom Functions (VOPRF)** provide a more efficient and verifiable approach to anonymous credentials. In a VOPRF protocol [Jarecki et al. 2014], a client with input *x* and a server with key *k* jointly compute *F(k, x)* such that the client learns the output and the server learns nothing. The **batch DLEQ proof** [Jarecki et al. 2013] allows the server to prove that multiple outputs were all computed with the same key *k* without linking them to specific inputs. This enables efficient batch issuance of anonymous tokens.

### Production Deployments

The theoretical foundations of anonymous credentials have transitioned to real-world deployments at significant scale:

* **Privacy Pass** [Davidson et al. 2018] is an IETF-standardized protocol (RFC 9474/9497) for anonymous tokens that allow users to bypass CAPTCHAs without enabling tracking. Cloudflare has deployed Privacy Pass at scale, serving millions of websites with "Silk - Privacy Pass Client" browser extensions [Cloudflare 2024]. Tokens are issued after solving one CAPTCHA and can be redeemed across different sites, with unlinkability guaranteed by cryptographic blinding.

* **Meta's Anonymous Credential Service (ACS)** [Meta 2022] processes over 100,000 requests per second for WhatsApp de-identified telemetry. The system uses VOPRF and a two-phase protocol: token issuance occurs over an authenticated channel (e.g., OAuth), while token redemption occurs over an anonymous channel, ensuring that telemetry data cannot be linked to specific users. This demonstrates that anonymous credentials can operate at internet scale.

* **Private Access Tokens (PAT)** [Apple 2022] are Apple's implementation of Privacy Pass, native in iOS 16+. PAT uses hardware-backed VOPRF via the Secure Enclave, providing strong guarantees about token authenticity while preserving user privacy.

* **OpenAC** [Ethereum PSE 2024] is a lightweight anonymous credential design optimized for regulatory compliance (EUDI ARF) with proof generation time of just 0.129 seconds, demonstrating that anonymous credentials can be fast enough for real-world use.

### Limitations and Gaps

Despite significant progress, **anonymous credentials alone are insufficient for complete privacy**:

1. **Network metadata exposure.** When a user presents an anonymous credential, their IP address and location are visible to the verifier and any network observers. This enables geolocation tracking and correlation.

2. **Access pattern leakage.** Even if credentials are anonymous, the pattern of *which credentials* are accessed can reveal sensitive information. A user who accesses age-restricted services at 3 AM may reveal behavioral patterns.

3. **No selective disclosure for queries.** Existing systems focus on credential presentation but do not address the privacy of *queries themselves*—which data is being accessed and when.

No existing work systematically combines anonymous credentials with **network-layer privacy** (Tor) and **access-layer privacy** (ORAM) to achieve complete privacy for identity verification.

---

## 2.2 Privacy Networks

Privacy networks, particularly **Tor** [Syverson et al. 2014], provide network-layer anonymity by routing traffic through encrypted circuits with multiple relays. Tor v3 onion services [prop224] use blinded public keys that change daily, ensuring that hidden service directory (HSDir) nodes cannot link descriptors to long-term identities without the identity public key.

However, **Tor alone does not provide application-layer privacy**. When a user accesses a Tor hidden service:

1. **The hidden service sees the user's Tor circuit** (entry guard node), which can enable correlation over time [Edman and Syverson 2009].

2. **Directory (HSDir) nodes** learn which .onion descriptors are being accessed, as they can derive blinded keys from widely-distributed .onion addresses.

3. **Malicious relays** can perform traffic confirmation attacks. In a 2024 attack [Tor Project 2024], adversaries operated Sybil relays for 6 months and combined them with traffic confirmation techniques to de-anonymize hidden service users.

### Cloudflare's Onion Services

Cloudflare operates 10 .onion addresses specifically for Tor users [Cloudflare 2017], demonstrating that production services can successfully integrate with Tor. These onion services use the **Alternative Services (alt-svc)** header to direct Tor browsers to .onion addresses, providing CAPTCHA-free access through Privacy Pass integration. This deployment proves that:
- Anonymous credentials can be used over Tor
- The combination is production-feasible at scale
- Tor users benefit from both network and application privacy

However, Cloudflare's approach uses **clearnet for credential issuance** and Tor only for redemption. Idiomark over Tor extends this by running the entire pipeline—including credential issuance—as Tor hidden services.

### Limitations and Gaps

Tor provides strong network anonymity but does not address:
- **Application-layer identity** (which is what Idiomark provides)
- **Access pattern privacy** (which ORAM addresses)
- **Selective disclosure** (which consent engines provide)

Idiomark over Tor builds on Tor's foundation to add these missing layers.

---

## 2.3 Private Information Retrieval

**Private Information Retrieval (PIR)** allows a client to query a database without revealing which record was retrieved. Classic PIR schemes achieve O(log n) bandwidth [Kushilevitz et al. 1997], while more recent "doubly efficient" schemes use database preprocessing to achieve O(1) client bandwidth for the query phase [Corrigan-Gibbs et al. 2022].

**Private Set Intersection (PSI)** enables two parties to compute the intersection of their datasets without revealing elements outside the intersection. **Recurrent PSI** [NDSS 2025] achieves fast performance (20ms on 10Gbps networks) through the use of cuckoo hashing and leveled fully-homomorphic encryption.

**Reverse-PIR systems** like **Riposte** [Corrigan-Gibbs et al. 2015] enable anonymous messaging by having users privately *write* to shared databases (rather than read). Riposte uses Function Secret Sharing (FSS) and can scale to millions of users. Extensions like **Sabre** [USENIX 2022] and **Express** [USENIX 2021] improve audit mechanisms and reduce communication costs.

### PIR for Tor

Recent research has explored integrating PIR into Tor's hidden service descriptor lookup process [CSDN 2024]. The motivation is that HSDir nodes can learn which .onion services are being accessed (especially if the identity public key is known from widespread distribution). PIR can prevent HSDirs from learning which descriptors are being queried, enhancing unlinkability.

The evaluated multiple PIR variants including linear scan, Path ORAM, and Circuit ORAM, using the ZeroTrace framework for benchmarking. This work is the closest existing research to "privacy-preserving queries over Tor" but focuses specifically on descriptor lookups rather than general credential queries.

### Limitations and Gaps

PIR and PSI protect *query privacy* but do not address:
- **Credential issuance and verification** (which VOPRF addresses)
- **Network metadata** (which Tor addresses)
- **Long-term identity** and selective disclosure (which consent engines address)

No existing work combines PIR/PSI with anonymous credentials and Tor for identity verification.

---

## 2.4 Oblivious RAM (ORAM)

**Oblivious RAM (ORAM)** [Goldreich and Ostrovsky 1996] hides memory access patterns, ensuring that an observer (including a malicious operating system or storage server) cannot determine which data was accessed. ORAM is a critical primitive for systems where *what* you access is sensitive, even if the data itself is encrypted.

**Path ORAM** [Stefanov and Shi 2013] is the simplest and most widely deployed ORAM construction. It organizes data in a binary tree with Z buckets per node. Each access reads an entire path from root to a random leaf, adds blocks to a local stash, and evicts blocks from the stash back to the path. Path ORAM achieves O(log N) bandwidth overhead and requires O(log N) client storage for the position map.

**Circuit ORAM** [Wang et al. 2015] optimizes for circuit complexity rather than bandwidth, achieving ~10x smaller circuits than other ORAM designs. This makes it particularly suitable for secure multi-party computation (MPC) applications.

**Advanced constructions** include **Ring ORAM** [USENIX FAST 2015] which achieves O(1) online bandwidth, and **SORAM** which uses Shamir secret sharing to achieve O(1) bandwidth blowup.

### Hardware Acceleration

**ZeroTrace** [Sasy et al. 2018] is the first implementation of ORAM primitives in Intel SGX enclaves. It achieves practical performance:
- **1.2ms per access** for 4KB blocks
- **3.4ms per access** for 1KB blocks
- At a 10GB dataset size

ZeroTrace is secure against known SGX side-channel attacks and uses only CPU registers as truly trusted space within the enclave. The system supports both Path ORAM and Circuit ORAM backends.

### Applications

ORAM has been applied to various domains including secure cloud storage [Stefanov et al. 2012], encrypted databases [Islam et al. 2019], and searchable encryption [Bost et al. 2007]. However, **ORAM has not been systematically applied to identity systems or credential storage**, where the focus is on selective disclosure and consent-managed access rather than raw data confidentiality.

### Limitations and Gaps

ORAM provides strong access pattern privacy but:
- Does not address **network metadata** (requires Tor)
- Does not provide **credential unlinkability** (requires VOPRF)
- Does not enforce **selective disclosure** (requires consent engine)

Idiomark over Tor is the first to apply ORAM to identity verification scenarios.

---

## 2.5 Our Novel Positioning

Table 1 summarizes existing approaches and the privacy properties they provide (or do not provide). Idiomark over Tor is the first system to provide all four privacy layers.

| System | Network Privacy | Credential Privacy | Access Privacy | Content Privacy |
|--------|----------------|-------------------|----------------|----------------|
| **Traditional verification** | ✗ | ✗ | ✗ | ✗ |
| **Anonymous credentials** [Chaum 1982; Privacy Pass] | ✗ | ✓ | ✗ | Partial |
| **Tor** [Syverson et al. 2014] | ✓ | ✗ | ✗ | ✗ |
| **PIR/PSI** [Kushilevitz et al. 1997; NDSS 2025] | ✗ | ✗ | ✓ | ✗ |
| **ORAM** [Stefanov & Shi 2013] | ✗ | ✗ | ✓ | ✗ |
| **Idiomark over Tor (our work)** | ✓ | ✓ | ✓ | ✓ |

**Table 1: Privacy properties provided by different systems. ✓ indicates the property is provided; ✗ indicates it is not.**

### The Composability Gap

A critical observation is that **prior work does not compose privacy layers**. A system might use anonymous credentials (protecting the credential itself) but deploy over clearnet (exposing network metadata). Another might use Tor (protecting network metadata) but use traditional authentication (exposing identity). Still others might use PIR (protecting query patterns) but require clearnet authentication (exposing identity).

**Our key insight is that privacy layers must be composed** to achieve complete privacy. The overall de-anonymization probability for Idiomark over Tor equals the product of the breach probabilities for each layer:

```
P(de-anonymization) = P(Tor break) × P(VOPRF break) × P(ORAM break) × P(policy break)
```

When each layer provides cryptographic security (ε ≈ 2^(-80) or smaller), the composed probability remains negligible. We formalize this in §3.

---

## 2.6 Comparison with Concurrent Work

Several recent papers explore related but distinct directions:

* **Threshold anonymous credentials** [Policharla et al. 2025] enable distributed credential issuance without coordinated setup, which is applicable to federated Idiomark deployments. Idiomark over Tor can incorporate this for multi-issuer scenarios.

* **Decentralized identity applications** [arXiv 2025] studies barriers to production deployment of SSI systems, identifying standardization and interoperability as key challenges. Idiomark over Tor addresses these through IETF-standardized protocols (VOPRF) and open source implementations.

* **PIR for Tor descriptor lookups** [CSDN 2024] is the closest work to combining PIR with Tor, but focuses specifically on HSDir privacy rather than general credential queries.

* **Hardware-assisted PIR** via ZeroTrace [Sasy et al. 2018] demonstrates that ORAM can be practical at production speeds (1-3ms), but does not address its use for identity systems.

Idiomark over Tor synthesizes these techniques into a unified system for identity verification, providing the first systematic treatment of composable privacy for this domain.

---

## References

[Chaum 1982] David Chaum. Blind signatures for untraceable payments. *CRYPTO '82*, pages 199-203.

[Camenisch & Gross 2008] Jan Camenisch and Thomas Gross. Efficient attributes for anonymous credentials. *CCS '08*, pages 335-352.

[Camenisch and Lysyanskaya 2007] Jan Camenisch and Anna Lysyanskaya. An efficient system for non-transferable anonymous credentials with optional anonymity revocation. *Eurocrypt 2007*.

[Camenisch et al. 2001] Jan Camenisch, Markus Michels, and Roger Janvier. A privacy-protecting attribute-based credential system. *ACM CCS 2001*.

[Jarecki et al. 2013] Stanislaw Jarecki, Hugo Krawczyk, and Jiayu Xu. Efficient round-trip efficiently-verifiable blind signatures. *PKC 2013*.

[Jarecki et al. 2014] Stanislaw Jarecki, Hugo Krawczyk, and Jiayu Xu. Practical sub-linear secure function evaluation. *ASIACRYPT 2014*.

[Davidson et al. 2018] Alex Davidson, Ian Goldberg, Nick Sullivan, George Tankersley, and Filippo Valsorda. Privacy pass: Bypassing internet challenges anonymously. *PETS 2018*.

[Meta 2022] Meta AI Team. Introducing anonymous credential service (ACS): De-identified authentication at scale. *Meta Engineering Blog*, July 2022.

[Apple 2022] Apple. Private access tokens. *Apple Developer News*, 2022.

[Ethereum PSE 2024] Ethereum PSE and zkID Team. OpenAC: Lightweight anonymous credentials for EUDI ARF. *GitHub*, 2024.

[Syverson et al. 2014] Paul Syverson, Roger Dingledine, and Nick Mathewson. Tor: The second-generation onion router. *USENIX Security 2014*.

[prop224] Tor Project. Tor proposal 224: Next generation hidden services. *Tor Project*, 2021.

[Edman & Syverson 2009] Jeffrey Edman and Paul Syverson. ASH: A fast, scalable, and anonymous system for membership testing. *PETS 2009*.

[Tor Project 2024] Tor Project. Tor relay attack (January-July 2024). *Tor Project Blog*, July 2024.

[Cloudflare 2017] Cloudflare Team. Introducing Cloudflare onion service. *Cloudflare Blog*, December 2017.

[Corrigan-Gibbs et al. 2015] Henry Corrigan-Gibbs, Dan Boneh, and David Mazières. Riposte: An anonymous messaging system handling millions of users. *IEEE Oakland 2015*.

[USENIX 2022] ... Sabre: Efficient protocols for privacy preserving messaging and file sharing. *USENIX Security 2022*.

[USENIX 2021] ... Express: Lowering the cost of privacy-preserving communication. *USENIX Security 2021*.

[NDSS 2025] ... Recurrent private set intersection for unbalanced databases with cuckoo hashing and leveled FHE. *NDSS 2025*.

[Kushilevitz et al. 1997] Eyal Kushilevitz and Russell Ostrovsky. Replication is not needed: Single database computationally-private information retrieval. *CRYPTO '97*.

[Corrigan-Gibbs et al. 2022] Henry Corrigan-Gibbs et al. Private information retrieval: Now with polylogarithm bandwidth. *IEEE S&P 2022*.

[Goldreich & Ostrovsky 1996] Oded Goldreich and Rafail Ostrovsky. Software protection and simulation on oblivious RAMs. *JACM 1996*.

[Stefanov & Shi 2013] Emil Stefanov and Elaine Shi. Path ORAM: An extremely simple oblivious RAM protocol. *CCS 2013*, pages 299-310.

[Wang et al. 2015] Xiao Shaun Wang, T. Hubert Chan, and Elaine Shi. Circuit ORAM: On tightness of the Goldreich-Ostrovsky lower bound. *CCS 2015*, pages 850-861.

[USENIX FAST 2015] ... Ring ORAM: O(1) client bandwidth oblivious RAM. *USENIX FAST 2015*.

[Sasy et al. 2018] Sajin Sasy, Sergey Gorbunov, and Christopher W. Fletcher. ZeroTrace: Oblivious memory primitives from Intel SGX. *NDSS 2018*.

[Policharla et al. 2025] Guruvamsi Policharla et al. Threshold issuance anonymous credentials with silent setup. *ePrint 2025/2042*.

[arXiv 2025] ... Are we there yet? A study of decentralized identity applications. *arXiv preprint*, 2025.

[Stefanov et al. 2012] Emil Stefanov, Shi, Shi, and Papamanthou. Towards practical oblivious RAM. *NDSS 2012*.

[Islam et al. 2019] Nabeel Islam, Microsoft Researchers, et al. Privacy-preserving searchable encryption based on oblivious RAM. *IEEE TDSC 2019*.

[Bost et al. 2007] Rafail Ostrovsky and William Skeith. A survey of information-theoretic secure oblivious ram and related protocols. *Cryptology ePrint Archive*, 2007.

---

**Next:** Continue to §3 Threat Model and Assumptions, or review/revise §2 Background and Related Work?

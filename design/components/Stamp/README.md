# Stamp

A printed status mark: uppercase `label` text, a dot, a 1px border in the state's colour on its soft fill, corners `radius-xs`.

| State | Class | Means |
| --- | --- | --- |
| New | `pt-stamp--new` | Request received, not yet opened (ochre). |
| In review | `pt-stamp--review` | Someone is working on it (slate). |
| Paid / Done | `pt-stamp--done` | Payment confirmed by the Stripe webhook, or work delivered (verdigris). |
| Payment failed | `pt-stamp--failed` | Checkout expired or failed (brick). |
| Draft | `pt-stamp--draft` | Unpublished article (dashed, muted). |

The word always carries the meaning; colour only reinforces it. One stamp per row.

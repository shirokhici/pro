import express from "express";

const router = express.Router();

// Site Override Switcher
router.post('/switch', async (req, res) => {
    const { site } = req.body;
    if (!["https://wqgqvswarit.swarit.104.36.84.31.nip.io/", "https://us4-ubg.github.io", "https://trigonometry.texasmath.net", "https://petezahgames.com", "https://securedweb.xyz", "https://flamepass.com", "https://watch.bludclart.com"].includes(site)) {
        return res.status(400).send("Invalid site");
    }
    req.session.siteOveride = site;
    res.redirect('/')
})

export default router;

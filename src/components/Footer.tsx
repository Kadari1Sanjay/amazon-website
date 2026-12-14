import { useStore } from '../store/StoreContext';

export function Footer({ compact = false }: { compact?: boolean }) {
  const { isSignedIn, navigate, setActiveModal, showToast } = useStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-auto">
      <button
        type="button"
        onClick={scrollToTop}
        className="block w-full bg-slate-navy hover:bg-squid-ink text-on-slate-navy text-center py-3 font-label text-label-md transition-colors duration-state-change cursor-pointer"
      >
        Back to top
      </button>

      {!compact && (
        <div className="bg-slate-navy border-t border-light-outline-strong/30 text-on-slate-navy py-8">
          <div className="max-w-5xl mx-auto px-page-margin grid grid-cols-2 md:grid-cols-4 gap-gutter-xl text-body-sm">
            <div className="flex flex-col gap-2 items-start">
              <h3 className="font-title text-title-sm text-on-squid-ink">Get to Know Us</h3>
              <button type="button" onClick={() => showToast('Amazon.in — India’s Trusted Online Store')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                About Amazon
              </button>
              <button type="button" onClick={() => showToast('Explore careers at Amazon Development Centre India')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Careers
              </button>
              <button type="button" onClick={() => showToast('Latest Amazon.in Great Indian Festival announcements')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Press Releases
              </button>
              <button type="button" onClick={() => navigate('search', { query: '', department: 'Electronics' })} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Amazon Science
              </button>
            </div>
            <div className="flex flex-col gap-2 items-start">
              <h3 className="font-title text-title-sm text-on-squid-ink">Connect with Us</h3>
              <button type="button" onClick={() => showToast('Follow @AmazonIN on Facebook')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Facebook
              </button>
              <button type="button" onClick={() => showToast('Follow @AmazonIN on Twitter')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Twitter
              </button>
              <button type="button" onClick={() => showToast('Follow @amazondotin on Instagram')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Instagram
              </button>
            </div>
            <div className="flex flex-col gap-2 items-start">
              <h3 className="font-title text-title-sm text-on-squid-ink">Make Money with Us</h3>
              <button type="button" onClick={() => navigate('admin')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Store Admin Console
              </button>
              <button type="button" onClick={() => showToast('Launch new brands with Amazon Accelerator')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Sell under Amazon Accelerator
              </button>
              <button type="button" onClick={() => showToast('Export globally with Amazon Global Selling')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Amazon Global Selling
              </button>
              <button type="button" onClick={() => showToast('Join Amazon Associates India')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Become an Affiliate
              </button>
            </div>
            <div className="flex flex-col gap-2 items-start">
              <h3 className="font-title text-title-sm text-on-squid-ink">Let Us Help You</h3>
              <button
                type="button"
                onClick={() => (isSignedIn ? setActiveModal('signin') : navigate('signin'))}
                className="text-on-footer-deep hover:underline cursor-pointer text-left"
              >
                Your Account
              </button>
              <button type="button" onClick={() => navigate('orders')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Returns Centre
              </button>
              <button type="button" onClick={() => showToast('100% Purchase Protection on all Amazon Fulfilled orders')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                100% Purchase Protection
              </button>
              <button type="button" onClick={() => showToast('24/7 Customer Support available for all orders')} className="text-on-footer-deep hover:underline cursor-pointer text-left">
                Help
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-footer-deep text-on-footer-deep py-5 text-center text-body-sm">
        <p>© 1996-2026, Amazon.com, Inc. or its affiliates · Amazon.in</p>
      </div>
    </footer>
  );
}

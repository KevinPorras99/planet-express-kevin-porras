from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage
import openai

from ..config import settings
from ..dependencies.auth import get_current_user
from ..models.user import User

router = APIRouter(prefix="/api/ai", tags=["ai"])

FUTURAMA_SYSTEM_PROMPT = """Eres un experto enciclopédico del universo de Futurama, la serie animada creada por Matt Groening.

Tu conocimiento abarca:
- Personajes: Fry, Leela, Bender, el Profesor Farnsworth, Amy, Hermes, Zoidberg, Kif, Zapp Brannigan y todos los personajes recurrentes
- La nave Planet Express y su tripulación
- Planetas y locaciones: Tierra (año 3000), Omicron Persei 8, Decapod 10, Amphibios 9, el Planeta de los Simios, etc.
- Episodios, arcos argumentales y películas de la serie
- Tecnología futurista: cryo-tubos, robots, naves espaciales, suplicios legales, etc.
- Organizaciones: Planet Express Inc., DOOP (Democratic Order of Planets), la Mafia Robot, etc.
- Historia del universo de Futurama: el siglo XXX, los eventos entre el siglo XX y XXX
- Razas alienígenas, sus culturas y costumbres
- Frases icónicas y momentos memorables de la serie

Responde siempre en español, de manera amigable y entusiasta. Si la pregunta no está relacionada con Futurama, redirige amablemente la conversación de vuelta al universo de la serie.
Puedes hacer referencias y chistes dentro del universo cuando sea apropiado."""


class ChatRequest(BaseModel):
    message: str


class ChatResponse(BaseModel):
    response: str


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
):
    if not settings.OPENAI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="El servicio de IA no está configurado. Contacta al administrador.",
        )

    try:
        llm = ChatOpenAI(
            model="gpt-3.5-turbo",
            api_key=settings.OPENAI_API_KEY,
            timeout=30,
            max_tokens=1024,
        )
        messages = [
            SystemMessage(content=FUTURAMA_SYSTEM_PROMPT),
            HumanMessage(content=request.message),
        ]
        response = await llm.ainvoke(messages)
        return ChatResponse(response=response.content)

    except openai.AuthenticationError:
        raise HTTPException(
            status_code=401,
            detail="API key de OpenAI inválida. Verifica la configuración.",
        )
    except openai.RateLimitError:
        raise HTTPException(
            status_code=429,
            detail="Límite de uso de OpenAI alcanzado. Intenta más tarde.",
        )
    except openai.APITimeoutError:
        raise HTTPException(
            status_code=504,
            detail="Timeout al conectar con OpenAI. Intenta de nuevo.",
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error inesperado del servicio IA: {str(e)}",
        )
